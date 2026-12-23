# Summoning Chess · Arcane 0.6.6 / Chaos 0.5.13

Serve this directory intact. No build, network assets or game runtime dependencies. From the repository root:

    python -m http.server 8731 --bind 127.0.0.1

Open http://127.0.0.1:8731/index.html for the intro and title screen. The two links open arcane.html and chaos.html. Publish all three HTML pages and assets/ together. Keep backups/ local. Baseline b633fc3 preserves the approved Haste. Use `git show b633fc3:index.html` to inspect it, not a backup copy.

## Editing one spell

- Spell names are keys. Find the name in assets/interface/chaos-catalog.js for its school, max, description and targeting. Keep card order stable. The six Arcane help entries are in arcane.html (`names`, `fullDesc`, `arcaneDetails`). Engines and game state remain in their original HTML (`opts`/`effect`/`cast` for Arcane, `arity`/`effect`/`trial`/`cast` for Chaos). Do not add audiovisual work to trial or AI simulation.
- assets/cards/<school>.js defines each scene, ordered back to front. Layers: shape, x, y, scale, rotation in degrees, motion, material. Omitted values default to 50,40,1,0,breathe,metal. Use the 100 × 80 viewBox. See shared-art.js for paths, skies, per-instance gradient IDs and the approved Haste override. card-animations.css controls motion and accessibility; card-presentation.css handles hands and markers.
- assets/effects/spell-effects.js: defs map names to path and motion, plan compares committed positions and links pieces by uid, play creates temporary pointer-transparent overlays. Chaos resolves Echo before presentation. Hidden casts use anonymous feedback rather than target, identity or sound; reveal cues occur on triggers. Keep cosmetic state out of repetition keys.
- assets/audio/spell-sounds.js: scores are [voice, attack Hz, middle Hz, release Hz, spacing seconds]. At most three spell buses. Movement, targeting, teleport, capture and haptics remain in the pages.
- assets/interface/card-inspection.js binds face-up nodes only, pauses offscreen art and renders the preview. card-preview.css reserves the right rail from 980px; short or narrow screens use inspection dialogs. Match and workshop dialogs read the same fields. deck-builder.js/.css control the workshop; illustrations.js is for sample positions only. Storage key summoning-chaos-decks-v1 is unchanged. Saved text is data, not HTML.

- assets/interface/last-spell.js keeps only the last public name and result per side, outside replay and game state. Call settle after reactions finish; pass null for a concealed base (including Echo of a secret). Public reactions still count. show selects the opponent of the current viewer. Both rails use CardLens.present. At widths below 1251px or heights below 600px the left rail becomes an inline disclosure.

## Verification

    node tests/catalog.cjs
    NODE_PATH=/usr/lib/node_modules/@playwright/cli/node_modules CHROME=$HOME/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell node tests/browser.cjs

Also run `node tests/last-spell.cjs` with the same NODE_PATH and CHROME for chain outcomes, privacy, reset, hover and responsive layouts. Run the browser tests with HTTP running. Override URL (include trailing slash), CHROME and NODE_PATH for other installations. Local run: Node 26.13.1, Chrome for Testing 158.0.8127.18, existing playwright-core. System Chromium hit the Unix socket path limit in the profile scratch directory; the cached headless shell avoids it. No installation needed here.

The catalog test checks coverage, unique signatures, animation references and page scripts. The browser test uses isolated storage, real click and emulated touch, controlled board/hand fixtures and offline audio. It exercises normal moves, counters, Ward, Fortify, secret masking, unusual targets, saves, AI replies and replay. It does not establish exhaustive gameplay correctness or device compatibility. Recheck visual balance, speaker levels, rumble and gamepad navigation on physical devices. Review workshop previews as illustrations, not legality simulations.

Regression notes: coverage initially caught duplicate rise cues; browser checks caught mobile hand compression, controller hover loss on scroll, and cosmetic wall metadata influencing repetition. These have dedicated checks or distinct definitions now. The existing Chaos rules engine uses automatic revival placement, knight-only Ascension and a single blocking Mirror Image. Descriptions follow implementation. Chaos counter prompts were replaced with themed dialogs in v0.5.3.

Reference: local 06-website-development/css/css-specifications/all-css/index.md chunk 3975, animation shorthand guidance only (edition not established). Owner requirements govern reduced motion and verification; no independent accessibility or release certification.

Last-spell reference guidance (local library, not a conformance claim): under 06-website-development/accessibility/web-content-accessibility-guidelines/, understanding/21/reflow.html chunk 18 informed the 320 CSS px disclosure check; techniques/failures/F103.html chunk 1 informed the non-focus-stealing status announcement.


## Environment integration v0.7.1

- assets/environments/environment-config.js and environment-engine.js are
  the approved background preview renderer and scene configuration.
- rotation.js stores the last selected environment and graphics setting in
  their own keys, independent of decks and match state. menu-rotation.js
  advances the shared cycle only on menu link activation.
- game-environment.js renders behind the viewport, never intercepting input.
  Use SCGameEnvironment.pulse only for committed public events, never trials,
  hidden spell plans or Mist-period reactions. All adapter errors are isolated
  from existing rules.
- The original v0.7.0 menu, rules, card art and sound files remain otherwise
  unchanged. See README for new deterministic and optional browser tests.


## Refinement v0.7.2

Pure deck-composition and seeded prebuilt recipes are in
assets/interface/deck-composer.js. No inference model is required in-game.
The current draft and saved case cover are presentation of a composition, not
game state; native browser storage is still used. Five saved records are
visible; older records are archived under summoning-chaos-decks-v1-legacy-archive.

The move engine still uses c=3 as the internal clock (decrements at each owner
turn start). displayedChaosCountdown caps the number at 2, matching the prior
Arcane behavior and preserving the two missed-turn design. No spell duration
or check/capture rule was changed. The new navigation queue defers until the
active action or mandatory reaction finishes; it cancels the not-yet-started
AI timer before confirmation. Restart clones both initial deck lists rather
than reconstructing from a partially played hand/draw/discard.

ChaosDemo is illustrative only; it renders the existing pieceArt and invokes
the same SpellFX and SpellAudio machinery. HandFan calculates stable card
hit-test positions; hover/touch changes only the fan presentation, not match
state. Direct device QA is still required (see WORK-PACKAGES-v0.7.2.md).

## v0.7.3 appearance hotfix

The new shared assets/interface/piece-art.js renderer owns a monotonically increasing gradient ID per piece SVG, all instances including previews and replay. Its clone helper renews paint IDs for capture fragments and moving spell ghosts, with solid fill fallbacks. The shapes and original two-color gradients are unchanged.
Waiting badges in both modes use a 14px circle and a high-contrast 10.5px numeral placed at the lower-right rune edge.

## v0.7.4 reference countdown badge

Both modes use the original Arcane countdown style matching the owner reference: 13px bold numeral, 20px minimum width, 2px dark border, rune-colored background, lower-right position. The unique gradients from v0.7.3 and all game logic remain intact.

## v0.7.5 portrait deck cases

The case cover is constrained to portrait 5:7 proportions and centered, with flex artwork, a two-line deck name and card count. All storage and deck generation logic is unchanged.
