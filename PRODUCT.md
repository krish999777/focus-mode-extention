# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Plain HTML/CSS/JS (Chrome Extension Manifest V3, zero build step — load directly via `chrome://extensions`).

## Users

Chrome users who want distraction-free work sessions and need firm friction against impulsively opening distracting websites or disabling their blocker mid-session.

## Product Purpose

Focus Mode is a Chrome extension that lets the user toggle Focus Mode on from the browser toolbar, choose either a timed commitment or an open-ended session ("until I turn it back off"), and block configured distracting websites with an in-page modal popup overlay.

## Positioning

A commitment-first Focus Mode blocker:
- Setting a duration locks deactivation until the timer completes, and **even after the timer expires, Focus Mode stays ON** until the user manually turns it off.
- Every settings change (adding/removing blocked sites, changing the Master Key) and any early deactivation before a timer completes requires the user's Master Key.

## Operating Context

- **Toolbar Popup (`popup.html`)**: 380–400px wide compact control panel opened from the Chrome extension icon. Handles first-run Master Key setup, Focus Mode toggle + duration picker, active timer/lock status, Master Key early-unlock, and Master Key-gated blocked sites configuration.
- **In-Page Blocker Overlay (`content.js`)**: Injected into disallowed websites whenever Focus Mode is active (both on navigation and on already-open tabs when activated). Renders inside an isolated Shadow DOM container with a full-viewport backdrop that obscures/blurs the page underneath, locks scrolling/interaction, states that Focus Mode is on, displays session/timer status, and lets the user close the tab, navigate back, or turn off Focus Mode with their Master Key.
- **Background Service Worker (`background.js`)**: Coordinates Focus Mode state in `chrome.storage.local`, schedules `chrome.alarms` for timer completion (updating badge/lock state without turning Focus Mode off), and pushes state updates to open tabs.

## Capabilities and Constraints

- **Master Key Onboarding**: First launch requires creating a Master Key (stored as a salted SHA-256 hash in `chrome.storage.local`, never plaintext).
- **Default Disallowed Sites**: Pre-populated with `x.com`, `twitter.com`, `reddit.com`, and `linkedin.com`.
- **Master Key-Gated Settings**: Adding a site, removing a site, or updating the Master Key requires verifying the current Master Key.
- **Duration & Lock Semantics**:
  - Mode A: Timed lock (presets such as 15m, 30m, 45m, 60m, or custom minutes). Deactivation via the normal toggle is locked until `endTime`. Once `endTime` passes, the lock lifts while Focus Mode remains `active: true` until toggled off.
  - Mode B: Indefinite ("Until I turn it back off"). Focus Mode stays active with no lock timer until the user toggles it off.
- **Early Override**: While a timed lock is active, entering the Master Key unlocks and turns off Focus Mode immediately.
- **Zero External Runtime Dependencies**: No build pipeline, no external CDN fonts/scripts (Chrome MV3 CSP-compliant).

## Product Principles

1. **Friction only where willpower fails**: Turning Focus Mode ON is effortless; modifying rules or quitting a timed session early requires deliberate Master Key entry.
2. **State honesty**: Always distinguish clearly between *Focus Mode Active (Locked until HH:MM)*, *Focus Mode Active (Timer complete — stays on until you turn it off)*, and *Focus Mode Off*.
3. **Complete page obscuration**: When a blocked site is accessed during Focus Mode, the in-page modal overlay must immediately prevent viewing or interacting with distracting feeds (including SPA route transitions and pre-opened tabs).
4. **Local privacy & MV3 compliance**: All hashes, timers, and domain lists live strictly in `chrome.storage.local` with zero external network requests.
