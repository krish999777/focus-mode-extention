(function (root) {
  'use strict';

  const DEFAULT_SITES =
    (root.FocusDomains && root.FocusDomains.DEFAULT_BLOCKED_SITES) || [
      'x.com',
      'twitter.com',
      'reddit.com',
      'linkedin.com',
    ];

  const DEFAULT_FOCUS_STATE = {
    active: false,
    mode: 'until_off',
    startedAt: null,
    durationMinutes: null,
    endTime: null,
  };

  function getDefaultData() {
    return {
      masterKeyHash: null,
      masterKeySalt: null,
      blockedSites: DEFAULT_SITES.slice(),
      focusMode: Object.assign({}, DEFAULT_FOCUS_STATE),
    };
  }

  function getLockStatus(focusMode, now = Date.now()) {
    const fm = focusMode || DEFAULT_FOCUS_STATE;
    if (!fm.active) {
      return {
        active: false,
        locked: false,
        expiredPendingOff: false,
        remainingMs: 0,
        mode: fm.mode || 'until_off',
        endTime: null,
      };
    }

    if (fm.mode === 'timed' && typeof fm.endTime === 'number') {
      const remainingMs = Math.max(0, fm.endTime - now);
      if (remainingMs > 0) {
        return {
          active: true,
          locked: true,
          expiredPendingOff: false,
          remainingMs,
          mode: 'timed',
          endTime: fm.endTime,
        };
      }
      return {
        active: true,
        locked: false,
        expiredPendingOff: true,
        remainingMs: 0,
        mode: 'timed',
        endTime: fm.endTime,
      };
    }

    return {
      active: true,
      locked: false,
      expiredPendingOff: false,
      remainingMs: 0,
      mode: 'until_off',
      endTime: null,
    };
  }

  function formatDurationClock(ms) {
    const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const mm = String(minutes).padStart(2, '0');
    const ss = String(seconds).padStart(2, '0');
    if (hours > 0) {
      const hh = String(hours).padStart(2, '0');
      return `${hh}:${mm}:${ss}`;
    }
    return `${mm}:${ss}`;
  }

  function formatTimeOfDay(timestamp) {
    if (typeof timestamp !== 'number') return '';
    try {
      return new Date(timestamp).toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch (_err) {
      return '';
    }
  }

  root.FocusStorage = {
    DEFAULT_FOCUS_STATE,
    getDefaultData,
    getLockStatus,
    formatDurationClock,
    formatTimeOfDay,
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
