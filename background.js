'use strict';

importScripts('shared/crypto.js', 'shared/domains.js', 'shared/storage.js');

const ALARM_NAME = 'focusTimerEnd';

async function getStoredState() {
  const defaults = FocusStorage.getDefaultData();
  const data = await chrome.storage.local.get(Object.keys(defaults));
  return {
    masterKeyHash: data.masterKeyHash || null,
    masterKeySalt: data.masterKeySalt || null,
    blockedSites: Array.isArray(data.blockedSites)
      ? data.blockedSites
      : defaults.blockedSites.slice(),
    focusMode:
      data.focusMode && typeof data.focusMode === 'object'
        ? Object.assign({}, FocusStorage.DEFAULT_FOCUS_STATE, data.focusMode)
        : Object.assign({}, FocusStorage.DEFAULT_FOCUS_STATE),
  };
}

async function ensureInitialized() {
  const existing = await chrome.storage.local.get([
    'blockedSites',
    'focusMode',
  ]);
  const defaults = FocusStorage.getDefaultData();
  const patch = {};
  if (!Array.isArray(existing.blockedSites)) {
    patch.blockedSites = defaults.blockedSites;
  }
  if (!existing.focusMode || typeof existing.focusMode !== 'object') {
    patch.focusMode = defaults.focusMode;
  }
  if (Object.keys(patch).length > 0) {
    await chrome.storage.local.set(patch);
  }
}

async function syncAlarmAndBadge(state) {
  const lockStatus = FocusStorage.getLockStatus(state.focusMode);

  if (!lockStatus.active) {
    await chrome.alarms.clear(ALARM_NAME);
    await chrome.action.setBadgeText({ text: '' });
    return lockStatus;
  }

  if (lockStatus.locked && typeof lockStatus.endTime === 'number') {
    await chrome.alarms.create(ALARM_NAME, { when: lockStatus.endTime });
    await chrome.action.setBadgeText({ text: 'LOCK' });
    await chrome.action.setBadgeBackgroundColor({ color: '#C83E2B' });
  } else if (lockStatus.expiredPendingOff) {
    await chrome.alarms.clear(ALARM_NAME);
    await chrome.action.setBadgeText({ text: 'DONE' });
    await chrome.action.setBadgeBackgroundColor({ color: '#2E6F56' });
  } else {
    await chrome.alarms.clear(ALARM_NAME);
    await chrome.action.setBadgeText({ text: 'ON' });
    await chrome.action.setBadgeBackgroundColor({ color: '#1B2A4A' });
  }

  return lockStatus;
}

function buildPublicState(state) {
  const lockStatus = FocusStorage.getLockStatus(state.focusMode);
  return {
    hasMasterKey: Boolean(state.masterKeyHash && state.masterKeySalt),
    blockedSites: state.blockedSites,
    focusMode: state.focusMode,
    lockStatus,
  };
}

async function broadcastState(state) {
  const publicState = buildPublicState(state);
  try {
    const tabs = await chrome.tabs.query({});
    await Promise.all(
      tabs.map((tab) => {
        if (typeof tab.id !== 'number') return Promise.resolve();
        return chrome.tabs
          .sendMessage(tab.id, {
            type: 'FOCUS_STATE_UPDATED',
            state: publicState,
          })
          .catch(() => {});
      })
    );
  } catch (_err) {
    // Tabs query may fail during shutdown; storage listeners handle fallback.
  }
  return publicState;
}

async function handleAction(message, sender) {
  await ensureInitialized();
  const state = await getStoredState();

  switch (message.type) {
    case 'GET_STATE': {
      await syncAlarmAndBadge(state);
      return { ok: true, state: buildPublicState(state) };
    }

    case 'SETUP_MASTER_KEY': {
      if (state.masterKeyHash) {
        return {
          ok: false,
          error: 'Master Key is already set. Use Change Master Key instead.',
        };
      }
      const key = typeof message.masterKey === 'string' ? message.masterKey : '';
      if (key.length < 4) {
        return {
          ok: false,
          error: 'Master Key must be at least 4 characters.',
        };
      }
      const salt = FocusCrypto.generateSalt();
      const hash = await FocusCrypto.hashMasterKey(key, salt);
      await chrome.storage.local.set({
        masterKeyHash: hash,
        masterKeySalt: salt,
      });
      const updated = await getStoredState();
      return { ok: true, state: buildPublicState(updated) };
    }

    case 'CHANGE_MASTER_KEY': {
      const currentKey =
        typeof message.currentKey === 'string' ? message.currentKey : '';
      const newKey = typeof message.newKey === 'string' ? message.newKey : '';
      const valid = await FocusCrypto.verifyMasterKey(
        currentKey,
        state.masterKeyHash,
        state.masterKeySalt
      );
      if (!valid) {
        return { ok: false, error: 'Current Master Key is incorrect.' };
      }
      if (newKey.length < 4) {
        return {
          ok: false,
          error: 'New Master Key must be at least 4 characters.',
        };
      }
      const salt = FocusCrypto.generateSalt();
      const hash = await FocusCrypto.hashMasterKey(newKey, salt);
      await chrome.storage.local.set({
        masterKeyHash: hash,
        masterKeySalt: salt,
      });
      const updated = await getStoredState();
      return { ok: true, state: buildPublicState(updated) };
    }

    case 'TURN_ON_FOCUS': {
      if (!state.masterKeyHash) {
        return { ok: false, error: 'Set up your Master Key first.' };
      }
      const mode = message.mode === 'timed' ? 'timed' : 'until_off';
      const now = Date.now();
      let focusMode;

      if (mode === 'timed') {
        const mins = Number(message.durationMinutes);
        if (!Number.isFinite(mins) || mins < 1 || mins > 1440) {
          return {
            ok: false,
            error: 'Choose a valid duration between 1 and 1440 minutes.',
          };
        }
        focusMode = {
          active: true,
          mode: 'timed',
          startedAt: now,
          durationMinutes: mins,
          endTime: now + mins * 60 * 1000,
        };
      } else {
        focusMode = {
          active: true,
          mode: 'until_off',
          startedAt: now,
          durationMinutes: null,
          endTime: null,
        };
      }

      await chrome.storage.local.set({ focusMode });
      const updated = await getStoredState();
      await syncAlarmAndBadge(updated);
      const publicState = await broadcastState(updated);
      return { ok: true, state: publicState };
    }

    case 'TURN_OFF_FOCUS': {
      const lockStatus = FocusStorage.getLockStatus(state.focusMode);
      if (lockStatus.locked) {
        return {
          ok: false,
          error:
            'Focus Mode is locked until your timer finishes. Enter your Master Key to turn it off early.',
        };
      }
      const focusMode = Object.assign({}, FocusStorage.DEFAULT_FOCUS_STATE);
      await chrome.storage.local.set({ focusMode });
      const updated = await getStoredState();
      await syncAlarmAndBadge(updated);
      const publicState = await broadcastState(updated);
      return { ok: true, state: publicState };
    }

    case 'MASTER_KEY_OFF': {
      const inputKey =
        typeof message.masterKey === 'string' ? message.masterKey : '';
      const valid = await FocusCrypto.verifyMasterKey(
        inputKey,
        state.masterKeyHash,
        state.masterKeySalt
      );
      if (!valid) {
        return { ok: false, error: 'Incorrect Master Key.' };
      }
      const focusMode = Object.assign({}, FocusStorage.DEFAULT_FOCUS_STATE);
      await chrome.storage.local.set({ focusMode });
      const updated = await getStoredState();
      await syncAlarmAndBadge(updated);
      const publicState = await broadcastState(updated);
      return { ok: true, state: publicState };
    }

    case 'ADD_SITE': {
      const inputKey =
        typeof message.masterKey === 'string' ? message.masterKey : '';
      const valid = await FocusCrypto.verifyMasterKey(
        inputKey,
        state.masterKeyHash,
        state.masterKeySalt
      );
      if (!valid) {
        return { ok: false, error: 'Incorrect Master Key.' };
      }
      const normalized = FocusDomains.normalizeDomain(message.domain);
      if (!normalized) {
        return {
          ok: false,
          error: 'Enter a valid domain such as youtube.com or x.com.',
        };
      }
      if (state.blockedSites.includes(normalized)) {
        return {
          ok: false,
          error: `${normalized} is already in your blocked list.`,
        };
      }
      const blockedSites = state.blockedSites.concat(normalized);
      await chrome.storage.local.set({ blockedSites });
      const updated = await getStoredState();
      const publicState = await broadcastState(updated);
      return { ok: true, state: publicState };
    }

    case 'REMOVE_SITE': {
      const inputKey =
        typeof message.masterKey === 'string' ? message.masterKey : '';
      const valid = await FocusCrypto.verifyMasterKey(
        inputKey,
        state.masterKeyHash,
        state.masterKeySalt
      );
      if (!valid) {
        return { ok: false, error: 'Incorrect Master Key.' };
      }
      const target = FocusDomains.normalizeDomain(message.domain);
      if (!target || !state.blockedSites.includes(target)) {
        return { ok: false, error: 'Site not found in blocked list.' };
      }
      const blockedSites = state.blockedSites.filter((site) => site !== target);
      await chrome.storage.local.set({ blockedSites });
      const updated = await getStoredState();
      const publicState = await broadcastState(updated);
      return { ok: true, state: publicState };
    }

    case 'CLOSE_CURRENT_TAB': {
      if (sender && sender.tab && typeof sender.tab.id === 'number') {
        await chrome.tabs.remove(sender.tab.id).catch(() => {});
      }
      return { ok: true };
    }

    default:
      return { ok: false, error: 'Unknown action.' };
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  await ensureInitialized();
  const state = await getStoredState();
  await syncAlarmAndBadge(state);
});

chrome.runtime.onStartup.addListener(async () => {
  await ensureInitialized();
  const state = await getStoredState();
  await syncAlarmAndBadge(state);
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== ALARM_NAME) return;
  // Timer expired: keep focusMode.active = true! Only update badge & notify UI.
  const state = await getStoredState();
  await syncAlarmAndBadge(state);
  await broadcastState(state);
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (!changeInfo.url && changeInfo.status !== 'complete') return;
  const state = await getStoredState();
  if (!state.focusMode.active) return;
  const targetUrl = changeInfo.url || (tab && tab.url) || '';
  if (!FocusDomains.getBlockedMatchForUrl(targetUrl, state.blockedSites)) {
    return;
  }
  chrome.tabs
    .sendMessage(tabId, {
      type: 'FOCUS_STATE_UPDATED',
      state: buildPublicState(state),
    })
    .catch(() => {});
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message.type !== 'string') {
    return false;
  }
  handleAction(message, sender)
    .then((result) => sendResponse(result))
    .catch((err) =>
      sendResponse({
        ok: false,
        error: err && err.message ? err.message : 'Unexpected extension error.',
      })
    );
  return true;
});
