(function () {
  'use strict';

  let appState = null;
  let selectedDuration = 30; // number (minutes) or 'until_off'
  let pendingKeyAction = null; // { type: 'MASTER_KEY_OFF' | 'ADD_SITE' | 'REMOVE_SITE', domain?, title, desc, confirmLabel, danger }
  let tickInterval = null;
  let activeTabDomain = null;

  const els = {
    headerSeal: document.getElementById('header-seal'),
    setupView: document.getElementById('setup-view'),
    setupForm: document.getElementById('setup-form'),
    setupKey: document.getElementById('setup-key'),
    setupKeyConfirm: document.getElementById('setup-key-confirm'),
    setupError: document.getElementById('setup-error'),
    setupDefaultSites: document.getElementById('setup-default-sites'),

    mainView: document.getElementById('main-view'),
    feedbackBanner: document.getElementById('feedback-banner'),
    timerDisplay: document.getElementById('timer-display'),
    sessionSub: document.getElementById('session-sub'),
    focusToggleBtn: document.getElementById('focus-toggle-btn'),
    switchLabel: document.getElementById('switch-label'),
    durationSection: document.getElementById('duration-section'),
    durCells: Array.from(document.querySelectorAll('.dur-cell')),
    customDurationBtn: document.getElementById('custom-duration-btn'),
    customMinutesWrap: document.getElementById('custom-minutes-wrap'),
    customMinutesInput: document.getElementById('custom-minutes-input'),
    earlyOverrideBar: document.getElementById('early-override-bar'),
    earlyUnlockBtn: document.getElementById('early-unlock-btn'),
    lockRuleNote: document.getElementById('lock-rule-note'),

    keyGatePanel: document.getElementById('key-gate-panel'),
    keyGateTitle: document.getElementById('key-gate-title'),
    keyGateDesc: document.getElementById('key-gate-desc'),
    keyGateForm: document.getElementById('key-gate-form'),
    keyGateInput: document.getElementById('key-gate-input'),
    keyGateSubmit: document.getElementById('key-gate-submit'),
    keyGateCancel: document.getElementById('key-gate-cancel'),
    keyGateError: document.getElementById('key-gate-error'),

    sitesCount: document.getElementById('sites-count'),
    quickBlockTabBtn: document.getElementById('quick-block-tab-btn'),
    quickBlockTabLabel: document.getElementById('quick-block-tab-label'),
    siteList: document.getElementById('site-list'),
    emptySites: document.getElementById('empty-sites'),
    addSiteForm: document.getElementById('add-site-form'),
    addSiteInput: document.getElementById('add-site-input'),
    addSiteError: document.getElementById('add-site-error'),

    openChangeKeyBtn: document.getElementById('open-change-key-btn'),
    closeChangeKeyBtn: document.getElementById('close-change-key-btn'),
    changeKeyPanel: document.getElementById('change-key-panel'),
    changeKeyForm: document.getElementById('change-key-form'),
    currentMasterKey: document.getElementById('current-master-key'),
    newMasterKey: document.getElementById('new-master-key'),
    confirmNewMasterKey: document.getElementById('confirm-new-master-key'),
    changeKeyError: document.getElementById('change-key-error'),
  };

  function sendMessage(payload) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(payload, (response) => {
        if (chrome.runtime.lastError) {
          resolve({ ok: false, error: chrome.runtime.lastError.message });
          return;
        }
        resolve(response || { ok: false, error: 'No response from extension.' });
      });
    });
  }

  function showBanner(text, isWarn = false) {
    els.feedbackBanner.textContent = text;
    els.feedbackBanner.className = isWarn
      ? 'feedback-banner feedback-banner--warn'
      : 'feedback-banner';
    els.feedbackBanner.hidden = false;
  }

  function clearBanner() {
    els.feedbackBanner.hidden = true;
    els.feedbackBanner.textContent = '';
  }

  function showError(el, text) {
    el.textContent = text;
    el.hidden = false;
  }

  function hideError(el) {
    el.hidden = true;
    el.textContent = '';
  }

  function openKeyGate(actionConfig) {
    els.changeKeyPanel.hidden = true;
    pendingKeyAction = actionConfig;
    els.keyGateTitle.textContent = actionConfig.title;
    els.keyGateDesc.textContent = actionConfig.desc;
    els.keyGateSubmit.textContent = actionConfig.confirmLabel || 'Confirm';
    els.keyGateSubmit.className = actionConfig.danger
      ? 'btn btn-danger'
      : 'btn btn-primary';
    els.keyGateInput.value = '';
    hideError(els.keyGateError);
    els.keyGatePanel.hidden = false;
    els.keyGateInput.focus();
  }

  function closeKeyGate() {
    pendingKeyAction = null;
    els.keyGateInput.value = '';
    hideError(els.keyGateError);
    els.keyGatePanel.hidden = true;
  }

  function renderDurationSelection() {
    const isCustom =
      typeof selectedDuration === 'number' &&
      ![15, 30, 60].includes(selectedDuration);

    els.durCells.forEach((btn) => {
      const val = btn.dataset.duration;
      const matches =
        val === 'until_off'
          ? selectedDuration === 'until_off'
          : Number(val) === selectedDuration;
      btn.setAttribute('aria-pressed', matches ? 'true' : 'false');
    });

    els.customDurationBtn.setAttribute(
      'aria-pressed',
      isCustom ? 'true' : 'false'
    );
    els.customMinutesWrap.hidden = !isCustom;
  }

  function renderSitesList() {
    const sites = (appState && appState.blockedSites) || [];
    els.sitesCount.textContent = String(sites.length);
    els.siteList.innerHTML = '';
    els.emptySites.hidden = sites.length > 0;

    sites.forEach((domain) => {
      const row = document.createElement('div');
      row.className = 'site-row';

      const name = document.createElement('span');
      name.className = 'site-domain';
      name.textContent = domain;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'remove-site-btn';
      removeBtn.innerHTML =
        '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="11" width="16" height="10"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span>Remove</span>';
      removeBtn.addEventListener('click', () => {
        clearBanner();
        openKeyGate({
          type: 'REMOVE_SITE',
          domain,
          title: 'Remove Blocked Site',
          desc: `Enter your Master Key to remove ${domain}.`,
          confirmLabel: 'Remove',
          danger: true,
        });
      });

      row.appendChild(name);
      row.appendChild(removeBtn);
      els.siteList.appendChild(row);
    });

    // Quick-add shortcut for active tab
    if (
      activeTabDomain &&
      !FocusDomains.matchBlockedDomain(activeTabDomain, sites)
    ) {
      els.quickBlockTabLabel.textContent = `Block current tab (${activeTabDomain})`;
      els.quickBlockTabBtn.hidden = false;
    } else {
      els.quickBlockTabBtn.hidden = true;
    }
  }

  function renderSessionStatus() {
    if (!appState) return;
    const lockStatus = FocusStorage.getLockStatus(appState.focusMode);

    if (!appState.hasMasterKey) {
      els.headerSeal.textContent = 'SETUP';
      els.headerSeal.className = 'status-seal status-seal--off';
      return;
    }

    if (!lockStatus.active) {
      els.headerSeal.textContent = 'OFF';
      els.headerSeal.className = 'status-seal status-seal--off';

      els.timerDisplay.textContent = 'Off';
      els.timerDisplay.className = 'timer-display';
      els.sessionSub.textContent = 'Choose a duration and toggle Focus Mode on.';

      els.focusToggleBtn.setAttribute('aria-checked', 'false');
      els.focusToggleBtn.className = 'focus-switch';
      els.switchLabel.textContent = 'OFF';

      els.durationSection.hidden = false;
      els.earlyOverrideBar.hidden = true;
      els.lockRuleNote.textContent =
        selectedDuration === 'until_off'
          ? 'Stays active until you manually turn Focus Mode off.'
          : 'Locks normal turn-off until timer completes, then stays on until you turn it off.';
      return;
    }

    // Active Focus Mode
    els.durationSection.hidden = true;

    if (lockStatus.locked) {
      const clock = FocusStorage.formatDurationClock(lockStatus.remainingMs);
      const endTimeStr = FocusStorage.formatTimeOfDay(lockStatus.endTime);

      els.headerSeal.textContent = `LOCKED · ${clock}`;
      els.headerSeal.className = 'status-seal status-seal--locked';

      els.timerDisplay.textContent = clock;
      els.timerDisplay.className = 'timer-display timer-display--active';
      els.sessionSub.textContent = endTimeStr
        ? `Locked until ${endTimeStr}`
        : 'Timer lock active';

      els.focusToggleBtn.setAttribute('aria-checked', 'true');
      els.focusToggleBtn.className = 'focus-switch is-locked';
      els.switchLabel.textContent = 'LOCKED';

      els.earlyOverrideBar.hidden = false;
      els.lockRuleNote.textContent =
        'Cannot turn off normally before timer finishes. Even after expiry, it stays on until turned off.';
    } else if (lockStatus.expiredPendingOff) {
      els.headerSeal.textContent = 'DONE · ON';
      els.headerSeal.className = 'status-seal status-seal--ready';

      els.timerDisplay.textContent = '00:00';
      els.timerDisplay.className = 'timer-display timer-display--ready';
      els.sessionSub.textContent = 'Timer complete — still blocking sites';

      els.focusToggleBtn.setAttribute('aria-checked', 'true');
      els.focusToggleBtn.className = 'focus-switch is-ready';
      els.switchLabel.textContent = 'ON';

      els.earlyOverrideBar.hidden = true;
      els.lockRuleNote.textContent =
        'Your timer finished. Toggle the switch off whenever you are ready to end Focus Mode.';
    } else {
      els.headerSeal.textContent = 'ON · UNTIL OFF';
      els.headerSeal.className = 'status-seal status-seal--on';

      els.timerDisplay.textContent = 'Until Off';
      els.timerDisplay.className = 'timer-display timer-display--active';
      els.sessionSub.textContent = 'Blocking listed sites';

      els.focusToggleBtn.setAttribute('aria-checked', 'true');
      els.focusToggleBtn.className = 'focus-switch';
      els.switchLabel.textContent = 'ON';

      els.earlyOverrideBar.hidden = true;
      els.lockRuleNote.textContent =
        'Focus Mode stays active until you turn it off.';
    }
  }

  function renderAll() {
    if (!appState) return;
    if (!appState.hasMasterKey) {
      els.setupView.hidden = false;
      els.mainView.hidden = true;
      els.setupDefaultSites.innerHTML = '';
      (appState.blockedSites || []).forEach((site) => {
        const chip = document.createElement('span');
        chip.className = 'domain-chip';
        chip.textContent = site;
        els.setupDefaultSites.appendChild(chip);
      });
    } else {
      els.setupView.hidden = true;
      els.mainView.hidden = false;
      renderDurationSelection();
      renderSitesList();
    }
    renderSessionStatus();
  }

  function startTicking() {
    if (tickInterval) clearInterval(tickInterval);
    tickInterval = setInterval(() => {
      if (appState && appState.focusMode && appState.focusMode.active) {
        renderSessionStatus();
      }
    }, 1000);
  }

  async function detectCurrentTabDomain() {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const activeTab = tabs && tabs[0];
      if (!activeTab || !activeTab.url) return;
      const parsed = new URL(activeTab.url);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        activeTabDomain = FocusDomains.normalizeDomain(parsed.hostname);
      }
    } catch (_err) {
      activeTabDomain = null;
    }
  }

  function wireEvents() {
    // Password reveal buttons
    document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.togglePassword);
        if (!target) return;
        target.type = target.type === 'password' ? 'text' : 'password';
      });
    });

    // First-run Master Key setup
    els.setupForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      hideError(els.setupError);
      const key = els.setupKey.value;
      const confirm = els.setupKeyConfirm.value;
      if (key.length < 4) {
        showError(els.setupError, 'Master Key must be at least 4 characters.');
        return;
      }
      if (key !== confirm) {
        showError(els.setupError, 'Master Keys do not match.');
        return;
      }
      const res = await sendMessage({ type: 'SETUP_MASTER_KEY', masterKey: key });
      if (!res.ok) {
        showError(els.setupError, res.error || 'Could not save Master Key.');
        return;
      }
      appState = res.state;
      renderAll();
    });

    // Duration preset buttons
    els.durCells.forEach((btn) => {
      btn.addEventListener('click', () => {
        const raw = btn.dataset.duration;
        selectedDuration = raw === 'until_off' ? 'until_off' : Number(raw);
        renderDurationSelection();
        renderSessionStatus();
      });
    });

    els.customDurationBtn.addEventListener('click', () => {
      const mins = Number(els.customMinutesInput.value) || 45;
      selectedDuration = Math.max(1, Math.min(1440, Math.round(mins)));
      renderDurationSelection();
      renderSessionStatus();
      els.customMinutesInput.focus();
      els.customMinutesInput.select();
    });

    els.customMinutesInput.addEventListener('input', () => {
      const mins = Number(els.customMinutesInput.value);
      if (Number.isFinite(mins) && mins >= 1 && mins <= 1440) {
        selectedDuration = Math.round(mins);
      }
    });

    // Primary Focus Mode Toggle
    els.focusToggleBtn.addEventListener('click', async () => {
      clearBanner();
      if (!appState) return;
      const lockStatus = FocusStorage.getLockStatus(appState.focusMode);

      if (!lockStatus.active) {
        let mode = 'until_off';
        let durationMinutes = null;
        if (selectedDuration !== 'until_off') {
          const customOpen = !els.customMinutesWrap.hidden;
          const mins = customOpen
            ? Number(els.customMinutesInput.value)
            : Number(selectedDuration);
          if (!Number.isFinite(mins) || mins < 1 || mins > 1440) {
            showBanner('Enter a custom duration between 1 and 1440 minutes.', true);
            return;
          }
          mode = 'timed';
          durationMinutes = Math.round(mins);
        }
        const res = await sendMessage({
          type: 'TURN_ON_FOCUS',
          mode,
          durationMinutes,
        });
        if (!res.ok) {
          showBanner(res.error || 'Could not enable Focus Mode.', true);
          return;
        }
        appState = res.state;
        closeKeyGate();
        renderAll();
        return;
      }

      if (lockStatus.locked) {
        openKeyGate({
          type: 'MASTER_KEY_OFF',
          title: 'Turn Off Focus Mode Early',
          desc: 'Timer is still locked. Enter your Master Key to turn Focus Mode off now.',
          confirmLabel: 'Turn Off',
          danger: true,
        });
        return;
      }

      const res = await sendMessage({ type: 'TURN_OFF_FOCUS' });
      if (!res.ok) {
        showBanner(res.error || 'Could not turn off Focus Mode.', true);
        return;
      }
      appState = res.state;
      closeKeyGate();
      renderAll();
    });

    els.earlyUnlockBtn.addEventListener('click', () => {
      clearBanner();
      openKeyGate({
        type: 'MASTER_KEY_OFF',
        title: 'Turn Off Focus Mode Early',
        desc: 'Enter your Master Key to override the remaining timer lock.',
        confirmLabel: 'Turn Off',
        danger: true,
      });
    });

    // Quick-block active tab
    els.quickBlockTabBtn.addEventListener('click', () => {
      if (!activeTabDomain) return;
      clearBanner();
      hideError(els.addSiteError);
      openKeyGate({
        type: 'ADD_SITE',
        domain: activeTabDomain,
        title: 'Add Blocked Site',
        desc: `Enter your Master Key to add ${activeTabDomain} to Focus Mode.`,
        confirmLabel: 'Add Site',
        danger: false,
      });
    });

    // Add site form -> validates domain, then opens Master Key gate
    els.addSiteForm.addEventListener('submit', (event) => {
      event.preventDefault();
      clearBanner();
      hideError(els.addSiteError);
      const normalized = FocusDomains.normalizeDomain(els.addSiteInput.value);
      if (!normalized) {
        showError(
          els.addSiteError,
          'Enter a valid domain (e.g. youtube.com or x.com).'
        );
        return;
      }
      if (appState && appState.blockedSites.includes(normalized)) {
        showError(els.addSiteError, `${normalized} is already blocked.`);
        return;
      }
      openKeyGate({
        type: 'ADD_SITE',
        domain: normalized,
        title: 'Add Blocked Site',
        desc: `Enter your Master Key to add ${normalized} to Focus Mode.`,
        confirmLabel: 'Add Site',
        danger: false,
      });
    });

    // Key gate confirmation
    els.keyGateCancel.addEventListener('click', closeKeyGate);

    els.keyGateForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!pendingKeyAction) return;
      hideError(els.keyGateError);
      const masterKey = els.keyGateInput.value;
      if (!masterKey) {
        showError(els.keyGateError, 'Enter your Master Key.');
        return;
      }

      const action = pendingKeyAction;
      const payload = { type: action.type, masterKey };
      if (action.domain) {
        payload.domain = action.domain;
      }

      const res = await sendMessage(payload);
      if (!res.ok) {
        showError(els.keyGateError, res.error || 'Verification failed.');
        els.keyGateInput.select();
        return;
      }

      appState = res.state;
      if (action.type === 'ADD_SITE') {
        els.addSiteInput.value = '';
        showBanner(`${action.domain} added to blocked sites.`);
      } else if (action.type === 'REMOVE_SITE') {
        showBanner(`${action.domain} removed from blocked sites.`);
      } else if (action.type === 'MASTER_KEY_OFF') {
        showBanner('Focus Mode turned off with Master Key.');
      }

      closeKeyGate();
      renderAll();
    });

    // Change Master Key drawer
    els.openChangeKeyBtn.addEventListener('click', () => {
      clearBanner();
      closeKeyGate();
      hideError(els.changeKeyError);
      els.changeKeyPanel.hidden = !els.changeKeyPanel.hidden;
      if (!els.changeKeyPanel.hidden) {
        els.changeKeyPanel.scrollIntoView({ block: 'nearest' });
        els.currentMasterKey.focus();
      }
    });

    els.closeChangeKeyBtn.addEventListener('click', () => {
      els.changeKeyPanel.hidden = true;
      els.changeKeyForm.reset();
      hideError(els.changeKeyError);
    });

    els.changeKeyForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      hideError(els.changeKeyError);
      const currentKey = els.currentMasterKey.value;
      const newKey = els.newMasterKey.value;
      const confirmNew = els.confirmNewMasterKey.value;

      if (!currentKey) {
        showError(els.changeKeyError, 'Enter your current Master Key.');
        return;
      }
      if (newKey.length < 4) {
        showError(els.changeKeyError, 'New Master Key must be at least 4 characters.');
        return;
      }
      if (newKey !== confirmNew) {
        showError(els.changeKeyError, 'New Master Keys do not match.');
        return;
      }

      const res = await sendMessage({
        type: 'CHANGE_MASTER_KEY',
        currentKey,
        newKey,
      });
      if (!res.ok) {
        showError(els.changeKeyError, res.error || 'Could not update Master Key.');
        return;
      }

      appState = res.state;
      els.changeKeyForm.reset();
      els.changeKeyPanel.hidden = true;
      showBanner('Master Key updated.');
      renderAll();
    });
  }

  async function init() {
    wireEvents();
    await detectCurrentTabDomain();
    const res = await sendMessage({ type: 'GET_STATE' });
    if (res && res.ok) {
      appState = res.state;
      renderAll();
      startTicking();
    } else {
      showBanner('Failed to load Focus Mode state.', true);
    }
  }

  init();
})();
