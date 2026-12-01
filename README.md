# Token Efficiency & Session Hygiene

Hand-drawn, step-animated talk deck (rough.js + GSAP, Excalidraw's Excalifont). No build step; everything is vendored.

## Run
Open `index.html` in Chrome, or serve the folder (`python3 -m http.server 8765`) and open http://localhost:8765.

## Presenting
| key | action |
| --- | --- |
| → / space / click | next animation step (finishes the current one if it is still playing) |
| ← | previous step (jumps, no animation) |
| r | replay the current step |
| n | toggle speaker notes |
| f | fullscreen |
| h | hide the progress dots |

The URL hash (`#2.3` = scene 2, step 3) tracks where you are, so reloading keeps your place.

## Structure
- `js/sketch.js`: hand-drawn primitives (rect, arrow, person, text) and animation helpers (draw-on, handwriting wipe, pop, token-dot flow, counters)
- `js/stack.js`: the to-scale vertical context stack (blocks sized by token count, read-head, cache overlay, braces)
- `js/doodles.js`: model icon, window frame and MCP tool-grid doodles
- `js/deck.js`: step engine. A scene is `{ title, notes[], build(ctx) → [step(tl), …] }`; going back rebuilds the scene and fast-forwards earlier steps
- `scenes/*.js`: one file per scene; add a `<script>` tag in `index.html` for new ones

Numbers on slides (0.1× cache reads, 1.25× cache writes, ~5 min API TTL, ~1 h in harnesses, $5/MTok) are illustrative. Check them against current provider docs before presenting.
