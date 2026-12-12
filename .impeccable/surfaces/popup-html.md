---
version: 1
slug: "popup-html"
primary_target: "popup.html"
related_targets: ["content.js"]
---

# Surface Brief: popup.html (and in-page blocked modal overlay)

- **Scope:** Chrome Extension Toolbar Popup (`popup.html`) & In-Page Focus Overlay (`content.js`)
- **Visitor Mode:** Operate

## Direction contract

THESIS: An indigo-headed Japanese desk-pad control sheet on warm uncoated paper where active commitment seals in cinnabar red and every rule change demands the Master Key — refusing generic dark cyber-lockers and weightless white SaaS cards.

OWN-WORLD: Ground `#F7F5EE` (uncoated desk paper), elevated card `#EFECE2`, crisp paper `#FFFDF9`, shell header `#1B2A4A` (iron-gall indigo), hairline rules `#D3CEC0`, ink `#1D201F`, secondary `#525654`, active lock & seal `#C83E2B` (cinnabar stamp ink), ready/unlocked accent `#2E6F56` (sage ink). Typography: self-hosted `Schibsted Grotesk` for UI and `JetBrains Mono` (`tabular-nums`) for countdowns and domain rows.

STORY: On first launch, the user sets their Master Key once. Thereafter, opening the toolbar popup lets them pick a timed lock (15m, 30m, 45m, 1h, custom) or open-ended "Until I turn it off" and toggle Focus Mode ON. While timed, normal turn-off stays locked — and even after expiry, Focus Mode stays ON until toggled off. Adding/removing sites or overriding an active timer early prompts for the Master Key inline without cluttering the resting view. Visiting a disallowed site shows an immediate blurred-backdrop modal popup announcing Focus Mode is on.

FIRST VIEWPORT: 400px-wide popup led by a `#1B2A4A` header (`Focus Mode` + live cinnabar/sage status seal), followed by the Session Control card (tabular countdown / status, primary toggle or Master Key Unlock button, and 4-column duration grid), then the Blocked Sites hairline list (`x.com`, `twitter.com`, `reddit.com`, `linkedin.com`) with Master Key-gated add/remove controls and a compact footer Master Key settings trigger.

FORM: Ink & Seal Desk Pad, candidate 4 of 7, `seed:ae12a1dcf37976fc` (raised by declined challengers: tabular timer/post-expiry hold contrast, hard separation of session control vs. guarded rules, strict cinnabar reservation for locks/blocks, cell-aligned duration grid, and clear per-domain row affordances).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
