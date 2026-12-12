(function () {
  'use strict';

  if (window.top !== window.self) {
    // Still block iframes if needed, or focus on top-level document.
    // Checking top-level avoids duplicate overlays inside embedded frames.
    return;
  }

  const HOST_ID = 'focus-mode-overlay-host';
  let shadowRootRef = null;
  let hostEl = null;
  let currentState = null;
  let currentMatchedSite = null;
  let countdownTimer = null;
  let domObserver = null;
  let prevHtmlOverflow = null;
  let prevBodyOverflow = null;
  let lastCheckedUrl = window.location.href;
  let keyFormExpanded = false;

  const SVG_SHIELD =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M12 2L4 5.5V11.5C4 16.8 7.4 21.4 12 23C16.6 21.4 20 16.8 20 11.5V5.5L12 2Z"/><circle cx="12" cy="11.5" r="2.5"/></svg>';
  const SVG_LOCK =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><rect x="4" y="11" width="16" height="10"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

  function getFontFaceCss() {
    if (
      typeof chrome === 'undefined' ||
      !chrome.runtime ||
      typeof chrome.runtime.getURL !== 'function'
    ) {
      return '';
    }
    const groteskUrl = chrome.runtime.getURL(
      'assets/fonts/schibsted-grotesk-latin.woff2'
    );
    const monoUrl = chrome.runtime.getURL(
      'assets/fonts/jetbrains-mono-latin.woff2'
    );
    return `
      @font-face {
        font-family: "FocusGrotesk";
        font-style: normal;
        font-weight: 400 700;
        font-display: swap;
        src: url("${groteskUrl}") format("woff2");
      }
      @font-face {
        font-family: "FocusMono";
        font-style: normal;
        font-weight: 500 600;
        font-display: swap;
        src: url("${monoUrl}") format("woff2");
      }
    `;
  }

  function pausePlayingMedia() {
    try {
      const mediaNodes = document.querySelectorAll('video, audio');
      for (let i = 0; i < mediaNodes.length; i += 1) {
        if (!mediaNodes[i].paused) {
          mediaNodes[i].pause();
        }
      }
    } catch (_err) {
      // Ignore cross-origin or detached media nodes.
    }
  }

  function applyScrollLock() {
    if (document.documentElement && prevHtmlOverflow === null) {
      prevHtmlOverflow = document.documentElement.style.overflow;
      document.documentElement.style.setProperty('overflow', 'hidden', 'important');
    }
    if (document.body && prevBodyOverflow === null) {
      prevBodyOverflow = document.body.style.overflow;
      document.body.style.setProperty('overflow', 'hidden', 'important');
    }
  }

  function releaseScrollLock() {
    if (document.documentElement && prevHtmlOverflow !== null) {
      document.documentElement.style.overflow = prevHtmlOverflow;
      prevHtmlOverflow = null;
    }
    if (document.body && prevBodyOverflow !== null) {
      document.body.style.overflow = prevBodyOverflow;
      prevBodyOverflow = null;
    }
  }

  function startDomGuard() {
    if (domObserver || !document.documentElement) return;
    domObserver = new MutationObserver(() => {
      if (!currentMatchedSite) return;
      if (hostEl && !document.documentElement.contains(hostEl)) {
        document.documentElement.appendChild(hostEl);
      }
      applyScrollLock();
      pausePlayingMedia();
    });
    domObserver.observe(document.documentElement, {
      childList: true,
      subtree: false,
    });
  }

  function stopDomGuard() {
    if (domObserver) {
      domObserver.disconnect();
      domObserver = null;
    }
  }

  function stopCountdown() {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }

  function updateCountdownDisplay() {
    if (!shadowRootRef || !currentState) return;
    const lockStatus = FocusStorage.getLockStatus(currentState.focusMode);
    const badgeEl = shadowRootRef.getElementById('fm-seal');
    const clockEl = shadowRootRef.getElementById('fm-timer');
    const noteEl = shadowRootRef.getElementById('fm-lock-note');
    const overrideWrap = shadowRootRef.getElementById('fm-override-wrap');
    const directOffBtn = shadowRootRef.getElementById('fm-direct-off');

    if (!lockStatus.active) {
      unmountOverlay();
      return;
    }

    if (lockStatus.locked) {
      const formatted = FocusStorage.formatDurationClock(lockStatus.remainingMs);
      const endTimeLabel = FocusStorage.formatTimeOfDay(lockStatus.endTime);
      if (badgeEl) {
        badgeEl.textContent = `LOCKED · ${formatted}`;
        badgeEl.className = 'fm-seal fm-seal-locked';
      }
      if (clockEl) {
        clockEl.textContent = formatted;
      }
      if (noteEl) {
        noteEl.textContent = endTimeLabel
          ? `Locked until ${endTimeLabel}. Stays on after expiry until you turn it off.`
          : 'Timer locked. Stays on after expiry until you turn it off.';
      }
      if (overrideWrap) overrideWrap.hidden = false;
      if (directOffBtn) directOffBtn.hidden = true;
    } else if (lockStatus.expiredPendingOff) {
      if (badgeEl) {
        badgeEl.textContent = 'TIMER DONE · ON';
        badgeEl.className = 'fm-seal fm-seal-ready';
      }
      if (clockEl) {
        clockEl.textContent = '00:00';
      }
      if (noteEl) {
        noteEl.textContent =
          'Timer complete. Focus Mode stays on until you turn it off.';
      }
      if (overrideWrap) overrideWrap.hidden = true;
      if (directOffBtn) directOffBtn.hidden = false;
    } else {
      if (badgeEl) {
        badgeEl.textContent = 'FOCUS ON';
        badgeEl.className = 'fm-seal fm-seal-locked';
      }
      if (clockEl) {
        clockEl.textContent = 'Until Off';
      }
      if (noteEl) {
        noteEl.textContent = 'Focus Mode stays active until you turn it off.';
      }
      if (overrideWrap) overrideWrap.hidden = true;
      if (directOffBtn) directOffBtn.hidden = false;
    }
  }

  function buildModalMarkup(matchedSite) {
    return `
      <style>
        ${getFontFaceCss()}
        :host {
          all: initial;
          position: fixed;
          inset: 0;
          z-index: 2147483647;
          display: block;
          font-family: "FocusGrotesk", "Schibsted Grotesk", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          color: #1D201F;
          -webkit-font-smoothing: antialiased;
        }
        *, *::before, *::after {
          box-sizing: border-box;
        }
        ::selection {
          background: #1B2A4A;
          color: #F7F5EE;
        }
        .fm-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(20, 29, 49, 0.84);
          backdrop-filter: blur(22px) saturate(0.65);
          -webkit-backdrop-filter: blur(22px) saturate(0.65);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }
        .fm-dialog {
          width: 100%;
          max-width: 440px;
          background: #F7F5EE;
          border: 2px solid #1B2A4A;
          box-shadow: 0 24px 60px rgba(10, 15, 28, 0.48);
          color: #1D201F;
          animation: fm-enter 180ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        @keyframes fm-enter {
          from { opacity: 0; transform: translateY(8px) scale(0.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .fm-header {
          background: #1B2A4A;
          color: #F7F5EE;
          padding: 15px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 2px solid #111C33;
        }
        .fm-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 15px;
          font-weight: 700;
          letter-spacing: -0.015em;
        }
        .fm-seal {
          font-family: "FocusMono", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.04em;
          padding: 4px 9px;
          font-variant-numeric: tabular-nums;
        }
        .fm-seal-locked {
          background: #C83E2B;
          color: #FFFDF9;
        }
        .fm-seal-ready {
          background: #2E6F56;
          color: #FFFDF9;
        }
        .fm-body {
          padding: 22px 22px 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .fm-title {
          margin: 0;
          font-size: 24px;
          font-weight: 700;
          line-height: 1.15;
          letter-spacing: -0.025em;
          color: #1B2A4A;
        }
        .fm-subtitle {
          margin: 6px 0 0;
          font-size: 14px;
          line-height: 1.5;
          color: #464B49;
        }
        .fm-domain {
          display: inline-block;
          font-family: "FocusMono", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 13px;
          font-weight: 600;
          color: #C83E2B;
          background: #EFECE2;
          border: 1px solid #D3CEC0;
          padding: 2px 7px;
        }
        .fm-status-box {
          background: #EFECE2;
          border: 1px solid #D3CEC0;
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .fm-status-row {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
        }
        .fm-status-label {
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #525654;
        }
        .fm-timer {
          font-family: "FocusMono", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 22px;
          font-weight: 600;
          letter-spacing: -0.02em;
          color: #1B2A4A;
          font-variant-numeric: tabular-nums;
        }
        .fm-lock-note {
          margin: 0;
          font-size: 13px;
          line-height: 1.45;
          color: #464B49;
          border-top: 1px solid #D3CEC0;
          padding-top: 8px;
        }
        .fm-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .fm-btn {
          appearance: none;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          padding: 11px 14px;
          cursor: pointer;
          border: 1px solid transparent;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
        }
        .fm-btn:focus-visible, .fm-input:focus-visible {
          outline: 2px solid #C83E2B;
          outline-offset: 2px;
        }
        .fm-btn-primary {
          background: #1B2A4A;
          color: #F7F5EE;
        }
        .fm-btn-primary:hover {
          background: #121D35;
        }
        .fm-btn-secondary {
          background: #FFFDF9;
          color: #1D201F;
          border-color: #BFB9A8;
        }
        .fm-btn-secondary:hover {
          background: #EFECE2;
          border-color: #1B2A4A;
        }
        .fm-btn-danger {
          background: #C83E2B;
          color: #FFFDF9;
        }
        .fm-btn-danger:hover {
          background: #AC3221;
        }
        .fm-btn-full {
          width: 100%;
        }
        .fm-override-wrap {
          border-top: 1px solid #D3CEC0;
          padding-top: 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .fm-override-trigger {
          background: transparent;
          border: 1px solid #C9C3B4;
          color: #525654;
          padding: 9px 12px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
        }
        .fm-override-trigger:hover {
          border-color: #C83E2B;
          color: #C83E2B;
          background: #FFFDF9;
        }
        .fm-key-form {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .fm-key-row {
          display: flex;
          gap: 8px;
        }
        .fm-input {
          flex: 1;
          min-width: 0;
          padding: 9px 11px;
          border: 1px solid #ABA493;
          background: #FFFDF9;
          color: #1D201F;
          caret-color: #C83E2B;
          font-family: inherit;
          font-size: 13px;
        }
        .fm-error {
          font-size: 12px;
          font-weight: 600;
          color: #9E2B1C;
          margin: 0;
        }
        [hidden] {
          display: none !important;
        }
      </style>
      <div class="fm-backdrop" role="dialog" aria-modal="true" aria-labelledby="fm-dialog-title">
        <div class="fm-dialog">
          <div class="fm-header">
            <div class="fm-brand">
              ${SVG_SHIELD}
              <span>Focus Mode</span>
            </div>
            <div class="fm-seal fm-seal-locked" id="fm-seal">FOCUS ON</div>
          </div>
          <div class="fm-body">
            <div>
              <h1 class="fm-title" id="fm-dialog-title">Focus Mode is On</h1>
              <p class="fm-subtitle">
                Access to <span class="fm-domain" id="fm-blocked-domain"></span> is paused while Focus Mode is active.
              </p>
            </div>
            <div class="fm-status-box">
              <div class="fm-status-row">
                <span class="fm-status-label">Session Status</span>
                <span class="fm-timer" id="fm-timer">--:--</span>
              </div>
              <p class="fm-lock-note" id="fm-lock-note"></p>
            </div>
            <div class="fm-actions">
              <button type="button" class="fm-btn fm-btn-primary" id="fm-close-tab">Close Tab</button>
              <button type="button" class="fm-btn fm-btn-secondary" id="fm-go-back">Go Back</button>
            </div>
            <button type="button" class="fm-btn fm-btn-secondary fm-btn-full" id="fm-direct-off" hidden>
              Turn Off Focus Mode
            </button>
            <div class="fm-override-wrap" id="fm-override-wrap" hidden>
              <button type="button" class="fm-override-trigger" id="fm-show-key-form">
                ${SVG_LOCK}
                <span>Turn off early with Master Key</span>
              </button>
              <form class="fm-key-form" id="fm-key-form" hidden>
                <div class="fm-key-row">
                  <input
                    type="password"
                    class="fm-input"
                    id="fm-master-key-input"
                    placeholder="Enter Master Key"
                    autocomplete="current-password"
                    required
                  />
                  <button type="submit" class="fm-btn fm-btn-danger">Unlock</button>
                </div>
                <p class="fm-error" id="fm-key-error" hidden></p>
              </form>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function wireModalEvents() {
    if (!shadowRootRef) return;
    const closeBtn = shadowRootRef.getElementById('fm-close-tab');
    const backBtn = shadowRootRef.getElementById('fm-go-back');
    const directOffBtn = shadowRootRef.getElementById('fm-direct-off');
    const showKeyBtn = shadowRootRef.getElementById('fm-show-key-form');
    const keyForm = shadowRootRef.getElementById('fm-key-form');
    const keyInput = shadowRootRef.getElementById('fm-master-key-input');
    const keyError = shadowRootRef.getElementById('fm-key-error');

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        chrome.runtime.sendMessage({ type: 'CLOSE_CURRENT_TAB' });
      });
    }

    if (backBtn) {
      backBtn.addEventListener('click', () => {
        if (window.history.length > 1) {
          window.history.back();
        } else {
          chrome.runtime.sendMessage({ type: 'CLOSE_CURRENT_TAB' });
        }
      });
    }

    if (directOffBtn) {
      directOffBtn.addEventListener('click', () => {
        chrome.runtime.sendMessage({ type: 'TURN_OFF_FOCUS' }, (res) => {
          if (res && res.ok) {
            unmountOverlay();
          }
        });
      });
    }

    if (showKeyBtn && keyForm) {
      showKeyBtn.addEventListener('click', () => {
        keyFormExpanded = !keyFormExpanded;
        keyForm.hidden = !keyFormExpanded;
        if (keyFormExpanded && keyInput) {
          keyInput.focus();
        }
      });
    }

    if (keyForm && keyInput && keyError) {
      keyForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const masterKey = keyInput.value;
        keyError.hidden = true;
        chrome.runtime.sendMessage(
          { type: 'MASTER_KEY_OFF', masterKey },
          (res) => {
            if (res && res.ok) {
              unmountOverlay();
            } else {
              keyError.textContent =
                (res && res.error) || 'Incorrect Master Key.';
              keyError.hidden = false;
              keyInput.select();
            }
          }
        );
      });
    }
  }

  function mountOverlay(matchedSite) {
    currentMatchedSite = matchedSite;
    applyScrollLock();
    pausePlayingMedia();
    startDomGuard();

    if (!hostEl) {
      hostEl = document.createElement('div');
      hostEl.id = HOST_ID;
      shadowRootRef = hostEl.attachShadow({ mode: 'closed' });
      shadowRootRef.innerHTML = buildModalMarkup(matchedSite);
      wireModalEvents();
    }

    const domainEl = shadowRootRef.getElementById('fm-blocked-domain');
    if (domainEl) {
      domainEl.textContent = matchedSite;
    }

    if (document.documentElement && !document.documentElement.contains(hostEl)) {
      document.documentElement.appendChild(hostEl);
    }

    updateCountdownDisplay();
    stopCountdown();
    countdownTimer = setInterval(updateCountdownDisplay, 1000);
  }

  function unmountOverlay() {
    currentMatchedSite = null;
    keyFormExpanded = false;
    stopCountdown();
    stopDomGuard();
    releaseScrollLock();
    if (hostEl && hostEl.parentNode) {
      hostEl.parentNode.removeChild(hostEl);
    }
    hostEl = null;
    shadowRootRef = null;
  }

  function evaluateCurrentUrl() {
    if (!currentState || !currentState.focusMode || !currentState.focusMode.active) {
      unmountOverlay();
      return;
    }
    const matched = FocusDomains.getBlockedMatchForUrl(
      window.location.href,
      currentState.blockedSites
    );
    if (matched) {
      mountOverlay(matched);
    } else {
      unmountOverlay();
    }
  }

  function loadAndEvaluate() {
    const defaults = FocusStorage.getDefaultData();
    chrome.storage.local.get(['blockedSites', 'focusMode'], (data) => {
      currentState = {
        blockedSites: Array.isArray(data.blockedSites)
          ? data.blockedSites
          : defaults.blockedSites,
        focusMode:
          data.focusMode && typeof data.focusMode === 'object'
            ? Object.assign({}, FocusStorage.DEFAULT_FOCUS_STATE, data.focusMode)
            : Object.assign({}, FocusStorage.DEFAULT_FOCUS_STATE),
      };
      evaluateCurrentUrl();
    });
  }

  function hookSpaNavigation() {
    const onUrlChange = () => {
      if (window.location.href !== lastCheckedUrl) {
        lastCheckedUrl = window.location.href;
        evaluateCurrentUrl();
      }
    };

    const origPushState = history.pushState;
    history.pushState = function () {
      const result = origPushState.apply(this, arguments);
      onUrlChange();
      return result;
    };

    const origReplaceState = history.replaceState;
    history.replaceState = function () {
      const result = origReplaceState.apply(this, arguments);
      onUrlChange();
      return result;
    };

    window.addEventListener('popstate', onUrlChange);
    window.addEventListener('hashchange', onUrlChange);
  }

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    if (!changes.focusMode && !changes.blockedSites) return;
    loadAndEvaluate();
  });

  chrome.runtime.onMessage.addListener((message) => {
    if (!message || message.type !== 'FOCUS_STATE_UPDATED' || !message.state) {
      return;
    }
    currentState = {
      blockedSites: message.state.blockedSites,
      focusMode: message.state.focusMode,
    };
    evaluateCurrentUrl();
  });

  hookSpaNavigation();
  loadAndEvaluate();

  document.addEventListener('DOMContentLoaded', () => {
    if (currentMatchedSite) {
      applyScrollLock();
      pausePlayingMedia();
      if (hostEl && document.documentElement && !document.documentElement.contains(hostEl)) {
        document.documentElement.appendChild(hostEl);
      }
    }
  });
})();
