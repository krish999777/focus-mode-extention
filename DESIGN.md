---
name: "Focus Mode"
description: "An indigo-headed Japanese desk-pad control sheet on warm uncoated paper where active commitment seals in cinnabar red and every rule change demands the Master Key."
colors:
  iron-gall-indigo: "#1B2A4A"
  iron-gall-indigo-deep: "#111C33"
  cinnabar-seal: "#C83E2B"
  cinnabar-seal-hover: "#AC3221"
  sage-seal: "#2E6F56"
  validation-error: "#9E2B1C"
  uncoated-paper: "#F7F5EE"
  desk-stock: "#E5E1D4"
  card-linen: "#EFECE2"
  crisp-paper: "#FFFDF9"
  sumi-ink: "#1D201F"
  graphite-ink: "#4E5351"
  slate-muted: "#616663"
  hairline-rule: "#CFC9BA"
  hairline-soft: "#E0DBD0"
  input-border: "#B8B2A1"
typography:
  display:
    fontFamily: "\"Schibsted Grotesk\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "\"Schibsted Grotesk\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: 1.45
    letterSpacing: "-0.02em"
  title:
    fontFamily: "\"Schibsted Grotesk\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.45
    letterSpacing: "-0.02em"
  body:
    fontFamily: "\"Schibsted Grotesk\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0em"
  label:
    fontFamily: "\"Schibsted Grotesk\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: 1.45
    letterSpacing: "0.06em"
  timer:
    fontFamily: "\"JetBrains Mono\", ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.03em"
    fontFeature: "\"tnum\""
  mono:
    fontFamily: "\"JetBrains Mono\", ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.45
    letterSpacing: "0em"
rounded:
  none: "0px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "18px"
  xl: "22px"
  2xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.iron-gall-indigo}"
    textColor: "{colors.uncoated-paper}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "9px 14px"
  button-primary-hover:
    backgroundColor: "{colors.iron-gall-indigo-deep}"
  button-danger:
    backgroundColor: "{colors.cinnabar-seal}"
    textColor: "{colors.crisp-paper}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "9px 14px"
  button-danger-hover:
    backgroundColor: "{colors.cinnabar-seal-hover}"
  button-secondary:
    backgroundColor: "{colors.crisp-paper}"
    textColor: "{colors.sumi-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "11px 14px"
  input-field:
    backgroundColor: "{colors.crisp-paper}"
    textColor: "{colors.sumi-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "8px 10px"
  desk-card:
    backgroundColor: "{colors.card-linen}"
    textColor: "{colors.sumi-ink}"
    rounded: "{rounded.none}"
    padding: "12px 14px"
  status-seal-locked:
    backgroundColor: "{colors.cinnabar-seal}"
    textColor: "{colors.crisp-paper}"
    typography: "{typography.mono}"
    rounded: "{rounded.none}"
    padding: "4px 9px"
  status-seal-ready:
    backgroundColor: "{colors.sage-seal}"
    textColor: "{colors.crisp-paper}"
    typography: "{typography.mono}"
    rounded: "{rounded.none}"
    padding: "4px 9px"
  domain-chip:
    backgroundColor: "{colors.crisp-paper}"
    textColor: "{colors.iron-gall-indigo}"
    typography: "{typography.mono}"
    rounded: "{rounded.none}"
    padding: "4px 8px"
---

# Design System: Focus Mode

## Overview

**Creative North Star: "Ink & Seal Desk Pad"**

Focus Mode is designed as a Japanese stationery desk pad rendered for Chrome's Manifest V3 runtime (`Ink & Seal Desk Pad`, candidate 4 of 7, `seed:ae12a1dcf37976fc`). Across both the 400px toolbar popup (`popup.html`) and the in-page Shadow DOM blocker overlay (`content.js`), the interface rejects dark cyber-lockers, neon productivity tropes, and rounded SaaS cards in favor of warm uncoated paper stock, crisp `0px` right-angle geometry, iron-gall indigo shell framing, and hairline rules.

The aesthetic serves commitment honesty. Starting Focus Mode is immediate and calm; modifying blocked rules or breaking a timed lock demands the Master Key inside an elevated indigo-bordered drawer. Once a session is locked or a domain is intercepted, cinnabar stamp ink (`#C83E2B`) announces the active boundary, shifting unmistakably to sage ink (`#2E6F56`) only when a timer completes and awaits manual release (`DONE · ON`).

**Key Characteristics:**
- **Warm Paper Stratification:** Four stepped paper neutrals (`desk-stock` → `uncoated-paper` → `card-linen` → `crisp-paper`) separate structural layers without heavy drop shadows.
- **Crisp 0px Desk-Pad Geometry:** Every card, input, button, switch, duration cell, seal badge, and modal frame uses sharp `0px` corners.
- **Strict Semantic Stamp Inks:** Iron-gall indigo handles authority and primary navigation; cinnabar red is reserved exclusively for active locks, blocks, focus rings, and destructive overrides; sage green signals expired-timer hold state and confirmation banners.
- **Self-Hosted Tabular Typography:** Bundled `Schibsted Grotesk` and `JetBrains Mono` (`assets/fonts/*.woff2`) run completely offline in both the popup and closed Shadow DOM overlays.

## Colors

The palette pairs archival iron-gall indigo with warm uncoated paper grounds and two disciplined stamp inks (cinnabar and sage) that communicate commitment state at a glance.

### Primary
- **Iron-Gall Indigo** (`iron-gall-indigo`): Shell header fill, primary buttons (`Save Master Key & Continue`, `Add Site`, `Confirm`, `Close Tab`), active duration cells, page/section headings, selected domain text, modal dialog border (`2px`), and text selection highlight.
- **Iron-Gall Indigo Deep** (`iron-gall-indigo-deep`): `2px` header bottom rule and hover state for primary actions in the popup (the Shadow DOM overlay uses `#121D35` on hover).

### Secondary
- **Cinnabar Seal** (`cinnabar-seal`): Reserved for active commitment seals (`LOCKED · MM:SS`, `ON · UNTIL OFF`, `FOCUS ON`), active switch track and border, locked countdown numerals, blocked domain badge text inside the overlay, `Master Key Off` / `Unlock` danger buttons, `focus-visible` outlines (`2px`), and input caret color.
- **Cinnabar Seal Hover** (`cinnabar-seal-hover`): Hover state for destructive override buttons.

### Tertiary
- **Sage Seal** (`sage-seal`): Post-expiry hold state (`DONE · ON`, `TIMER DONE · ON`, `00:00` ready timer, and unlocked switch track) plus confirmation banner border (`#E4EFE9` fill, `#1D4A39` text).
- **Validation Error** (`validation-error`): Inline form validation error copy and the `Timer locked. Need to stop early?` override prompt.

### Neutral
- **Uncoated Paper** (`uncoated-paper`): Main popup sheet background, duration grid cell background, in-page modal body, and light text over indigo headers/buttons.
- **Desk Stock** (`desk-stock`): Outer `html` backdrop visible behind the 400px popup body when rendered in wider browser viewports.
- **Card Linen** (`card-linen`): Elevated resting containers (`.desk-card`), domain count badge, remove-site button background, and overlay session status box.
- **Crisp Paper** (`crisp-paper`): Form inputs, domain preview chips, switch housing and thumb, quick-block tab button, inline Master Key verification drawer, secondary overlay buttons, and text on cinnabar/sage seals.
- **Sumi Ink** (`sumi-ink`): Primary body copy, field labels, and domain rows.
- **Graphite Ink** (`graphite-ink`): Supporting descriptions, rule notes, and muted control labels (the Shadow DOM overlay uses `#464B49` and `#525654`).
- **Slate Muted** (`slate-muted`): Input placeholders and the `Salted Hash · Local` footer metadata.
- **Hairline Rule** (`hairline-rule`): `1px` borders around cards, duration grid cells, quick-block tab dash-rule, and section headers (the Shadow DOM overlay uses `#D3CEC0`, `#BFB9A8`, and `#C9C3B4`).
- **Hairline Soft** (`hairline-soft`): Subtle `1px` bottom divider separating rows in the blocked sites list.
- **Input Border** (`input-border`): `1px` stroke around text and password inputs (overlay inputs use `#ABA493`).

### Named Rules
**The Cinnabar Reservation Rule.** Reserve `cinnabar-seal` exclusively for active lock/block states, Master Key override actions, destructive confirmation, and `focus-visible` outlines; never use it for resting decoration or ordinary links at rest.
**The Post-Expiry Contrast Rule.** When a timed lock finishes (`expiredPendingOff`), transition the seal, switch, and countdown from `cinnabar-seal` to `sage-seal` (`DONE · ON` / `00:00`) while keeping Focus Mode active—never revert to the `OFF` state automatically.

## Typography

**Display Font:** `Schibsted Grotesk` (self-hosted WOFF2, weights 400–700, fallback `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`)
**Body Font:** `Schibsted Grotesk`
**Label/Mono Font:** `JetBrains Mono` (self-hosted WOFF2, weights 500–600, fallback `ui-monospace, SFMono-Regular, Menlo, monospace`)

**Character:** A crisp neo-grotesque paired with a technical monospace engineered for zero-jitter `tabular-nums` countdowns and scannable domain strings under tight 400px constraints.

### Hierarchy
- **Display** (700, `24px`, `1.15` line-height, `-0.025em` tracking): In-page blocker modal headline (`Focus Mode is On`).
- **Headline** (700, `19px`, `1.45` line-height, `-0.02em` tracking): First-run onboarding heading (`Set Your Master Key`).
- **Title** (700, `16px`, `1.45` line-height, `-0.02em` tracking): Header wordmark (`Focus Mode`; `15px` in the in-page overlay header).
- **Body** (400, `14px`, `1.45` line-height): Base sheet copy and overlay subtitles (`13px` in dense popup inputs/buttons, `12px–12.5px` for helper notes).
- **Label** (700, `12px`, `1.45` line-height, `0.06em` tracking, uppercase): Section headers (`Blocked Sites`, `Pre-configured Blocked Sites`, and `Session Status` in the overlay at `12px` weight 600, `0.05em`).
- **Timer** (600, `24px` in popup / `22px` in overlay, `1.1` line-height, `-0.03em` tracking, `tabular-nums`): Live countdown (`MM:SS`), `Off`, `00:00`, and `Until Off`.
- **Mono** (500–600, `11px–13px`, `1.45` line-height): Domain rows (`13px`), blocked domain pill (`13px`), duration grid cells (`12px`), domain chips (`12px`), count badge (`11px`), and status seals (`11px`, `0.04em` tracking).

### Named Rules
**The Zero-Jitter Tabular Rule.** Apply `JetBrains Mono` with `font-variant-numeric: tabular-nums` to every countdown, clock seal, count badge, and duration cell so ticking seconds never shift neighboring controls.
**The Self-Hosted MV3 Font Rule.** Load all fonts strictly from local `assets/fonts/*.woff2` assets (and `chrome.runtime.getURL(...)` inside `content.js` Shadow DOM as `FocusGrotesk` / `FocusMono`) with zero external font CDNs.

## Layout

The toolbar popup (`popup.html`) is a fixed `400px` single-column vertical desk sheet centered on `desk-stock` with `12px 18px` main padding and `11px` vertical rhythm between sections. Cards sit full-width inside the `364px` content column with `12px 14px` internal padding and `8px` internal gaps. The blocked sites list caps at `max-height: 168px` with a `7px` square-thumb scrollbar so the add-site form and footer remain reachable without inflating the popup.

The in-page blocker (`content.js`) mounts a closed Shadow DOM host at `position: fixed; inset: 0; z-index: 2147483647` over a `24px`-padded centered flex backdrop (`rgba(20, 29, 49, 0.84)` with `backdrop-filter: blur(22px) saturate(0.65)`). The modal dialog caps at `max-width: 440px` (`width: 100%`), uses `15px 20px` header padding and `22px 22px 20px` body padding (`16px` vertical gap), and arranges primary escape actions (`Close Tab`, `Go Back`) in an equal `1fr 1fr` grid with a `10px` gap.

## Elevation & Depth

Surfaces are flat at rest and establish hierarchy through warm paper tonal stepping (`desk-stock` → `uncoated-paper` → `card-linen` → `crisp-paper`) bounded by `1px` hairline rules. Shadows appear only for three deliberate interactive or modal moments:

### Shadow Vocabulary
- **Switch Thumb Lift** (`box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18)`): Subtle physical separation for the sliding thumb inside the inset switch track.
- **Master Key Drawer Lift** (`box-shadow: 0 8px 20px rgba(27, 42, 74, 0.12)`): Cool indigo ambient shadow distinguishing the inline Master Key verification drawer when summoned over the resting sheet.
- **In-Page Blocker Modal** (`box-shadow: 0 24px 60px rgba(10, 15, 28, 0.48)`): Deep structural elevation anchoring the `440px` blocker dialog above blurred third-party websites.

### Named Rules
**The Flat-By-Default Rule.** Resting desk cards, domain rows, duration cells, and inputs carry zero drop shadows; convey separation with `1px` hairlines and tonal paper steps.

## Shapes

Every component strictly adheres to `0px` corner radii (`rounded.none`), echoing cut index cards and ledger pads. Structural framing relies on crisp strokes: `2px` bottom border on the indigo shell header (`iron-gall-indigo-deep`), `2px` full frame around the in-page blocker dialog (`iron-gall-indigo`), `1.5px` indigo border on the active Master Key verification drawer, `1px` solid hairlines on cards/cells/inputs, and a `1px dashed` rule on the empty-state box and quick-block active-tab shortcut (solidifying on hover).

## Components

### Buttons
Compact, zero-radius rectangular triggers with `1px solid transparent` borders and `120ms ease` color transitions.
- **Shape:** Sharp rectangular corners (`0px` radius).
- **Primary:** `iron-gall-indigo` fill, `uncoated-paper` text, `9px 14px` padding (`11px 14px` in overlay), `600` weight.
- **Hover / Focus:** Darkens to `iron-gall-indigo-deep` (`#121D35` in overlay); keyboard focus shows a `2px solid #C83E2B` outline with `2px` offset.
- **Danger / Secondary:** Danger buttons (`Master Key Off`, `Unlock`) use `cinnabar-seal` fill with `crisp-paper` text, darkening to `cinnabar-seal-hover` (`btn-sm` uses `6px 10px` padding, `12px` type). Overlay secondary buttons (`Go Back`, `Turn Off Focus Mode`) use `crisp-paper` fill, `sumi-ink` text, and `#BFB9A8` border (`card-linen` fill + `iron-gall-indigo` border on hover).

### Chips
Compact monospace domain tokens used during first-run setup and inside the blocked overlay sentence.
- **Style:** `crisp-paper` fill, `iron-gall-indigo` text, `1px solid` `hairline-rule`, `4px 8px` padding (`0px` radius); in the overlay, `.fm-domain` uses `card-linen` fill, `cinnabar-seal` weight-600 text, `#D3CEC0` border, and `2px 7px` padding.
- **State:** Static display tokens (`x.com`, `twitter.com`, `reddit.com`, `linkedin.com`).

### Cards / Containers
Tactile ledger blocks holding session controls, onboarding forms, and status readouts.
- **Corner Style:** Sharp rectangular (`0px` radius).
- **Background:** `card-linen` (`#EFECE2`) for resting `.desk-card` and overlay `.fm-status-box`; `crisp-paper` (`#FFFDF9`) for the elevated `.key-gate-panel` verification drawer.
- **Shadow Strategy:** Flat at rest; `0 8px 20px rgba(27, 42, 74, 0.12)` on `.key-gate-panel` only.
- **Border:** `1px solid` `hairline-rule` (`1.5px solid` `iron-gall-indigo` on `.key-gate-panel`).
- **Internal Padding:** `12px 14px` in popup cards (`8px` gap); `14px 16px` in overlay status box.

### Inputs / Fields
Crisp paper entry boxes for domains, numeric custom minutes, and masked Master Keys.
- **Style:** `1px solid` `input-border` (`#ABA493` in overlay), `crisp-paper` fill, `sumi-ink` text, `8px 10px` padding (`9px 11px` in overlay), `0px` radius, `cinnabar-seal` caret; domain inputs use `JetBrains Mono` at `12.5px`.
- **Focus:** `2px solid #C83E2B` outline with `2px` offset.
- **Error / Disabled:** Inline `.form-error` message below the field in `validation-error` (`#9E2B1C`, `12px`, `600` weight).

### Navigation
Single-header shell and compact footer utility bar.
- **Header:** Full-bleed `iron-gall-indigo` bar (`12px 18px` popup, `15px 20px` overlay) with `2px` `iron-gall-indigo-deep` bottom border, `20px` square-stroke shield SVG + `Focus Mode` wordmark on the left, and live `.status-seal` on the right.
- **Footer:** `8px` top padding over a `1px solid` `hairline-rule` divider containing the underlined `Change Master Key` text trigger (`iron-gall-indigo`, turning `cinnabar-seal` on hover) and `Salted Hash · Local` metadata (`slate-muted`).

### Status Seal
A monospace commitment stamp anchored in the top-right of both the popup header and the in-page blocker header.
- **Off / Setup (`OFF`, `SETUP`):** Translucent paper tint (`rgba(247, 245, 238, 0.12)`) with `rgba(247, 245, 238, 0.34)` border and `uncoated-paper` text.
- **Locked / Active (`LOCKED · MM:SS`, `ON · UNTIL OFF`, `FOCUS ON`):** Solid `cinnabar-seal` fill with `crisp-paper` text.
- **Expired Hold (`DONE · ON`, `TIMER DONE · ON`):** Solid `sage-seal` fill with `crisp-paper` text.

### Focus Commitment Switch
A square-tracked toggle control (`38px × 22px` track, `18px × 18px` thumb) housed in a `crisp-paper` bordered capsule (`5px 10px 5px 6px` padding) with an adjacent monospace state label (`OFF`, `ON`, or `LOCKED`). When timed-lock is active, the thumb shifts `16px` right over a `cinnabar-seal` track and reveals an `11px` cinnabar padlock SVG inside the thumb; clicking it opens the Master Key early-off gate rather than disabling Focus Mode directly.

### Duration Grid
A four-column equal-width cell bar (`15m`, `30m`, `1h`, `Until Off`) wrapped in a `1px` `hairline-rule` frame with internal vertical dividers and `0px` radii. Active selection flips the cell to `iron-gall-indigo` fill with `uncoated-paper` text. A secondary `Custom timer` toggle row sits directly below with a right-aligned `72px` numeric minute input (`1–1440`).

### Blocked Sites Row & Quick-Block Shortcut
Per-domain rows (`6px 2px` padding, `1px` `hairline-soft` bottom divider) pair a truncated `JetBrains Mono` domain name with a `card-linen` `Remove` button carrying an `11px` padlock icon (hovering shifts border and ink to `cinnabar-seal`). When the active Chrome tab is an unblocked HTTP/HTTPS domain, a dashed `crisp-paper` banner (`Block current tab (<domain>)` / `+ Add`) appears above the list.

### In-Page Shadow DOM Modal Overlay
Injected at `document_start` inside a `closed` Shadow DOM host (`focus-mode-overlay-host`), locking `<html>` and `<body>` scrolling, pausing `<video>`/`<audio>`, guarding against DOM removal via `MutationObserver`, and intercepting SPA history navigation. It presents a `440px` indigo-framed desk-pad modal (`180ms cubic-bezier(0.22, 1, 0.36, 1)` entrance) with the blocked domain pill, live session countdown box, `Close Tab` / `Go Back` actions, and conditional `Turn Off Focus Mode` (expired or `Until Off`) or Master Key early-unlock disclosure.

## Do's and Don'ts

### Do:
- **Do** keep every corner at `0px` (`rounded.none`) across both the popup and the Shadow DOM blocker overlay.
- **Do** preserve the four-step warm paper hierarchy (`#E5E1D4`, `#F7F5EE`, `#EFECE2`, `#FFFDF9`) and `1px` hairline divisions instead of adding resting card shadows.
- **Do** distinguish active locks (`#C83E2B`) from timer-expired hold state (`#2E6F56`) across header seals, timer numerals, and switch tracks.
- **Do** gate every blocked-site edit, Master Key change, and early-lock override behind explicit Master Key verification.
- **Do** use self-hosted `Schibsted Grotesk` and `JetBrains Mono` (`tabular-nums`) for all UI and countdown/domain surfaces.

### Don't:
- **Don't** introduce rounded pills, circular toggle thumbs, or floating card drop shadows on resting panels.
- **Don't** use `cinnabar-seal` (`#C83E2B`) for neutral accents, resting borders, or non-lock/non-destructive states.
- **Don't** automatically switch Focus Mode to `OFF` when a timed countdown reaches `00:00`; always transition to the `DONE · ON` sage hold state until the user manually toggles off.
- **Don't** reference external CDN fonts, external icon libraries, or un-scoped page CSS inside `content.js` Shadow DOM overlays.
