# Summoning Chess 0.12.0

Arcane v0.6.15 and Chaos v0.5.24 support private invitations, resumable online games, player accounts and public matchmaking. The same game can run on Node.js or Cloudflare Workers.

[Play multiplayer](https://summoning-chess.mhvk7nghhy.workers.dev/online.html) · [Open the main menu](https://mutantbog.github.io/summoning-chess/)

## Multiplayer quick start

Use Node.js 24. From the extracted folder run these commands.

    npm ci --omit=dev
    npm start

Visit http://127.0.0.1:8732/online.html to start a game. For Cloudflare setup, sign-in keys, backups and two-device play, see [MULTIPLAYER.md](MULTIPLAYER.md). See RELEASE-0.12.0.md for the new rules, design decisions and verification scope.

## Playing from your hand

Hover or touch a card to see its art, effect, casting instructions and timing. Slide across the hand to browse. Releasing a swipe spends nothing. Tap to select a card. Choose targets to lower the reading card and reveal the highlighted squares. For an untargeted spell, tap that card a second time or press Cast. Cancel clears the selection. Cards have no discard button. End turn prompts for discards only when the hand limit applies.

Open Opponent’s Last Spell to read the latest public spell. On phones, Game opens the settings. Turn the phone sideways for the board on the left and hand on the right. The workshop still supports holding a card to inspect it. Hold a piece to read its status during local games.

Both 3D wizards have ten idle stances with smoother transitions, gestures for eight schools, and reactions to captures, check, victory and defeat. Use the Wizards toggle to hide or show them. Static graphics and reduced motion keep them still.

## Local AI and pass-and-play

Open the repository root through an ordinary static web server or GitHub Pages. No build or runtime package install is needed.

    python3 -m http.server 8731 --bind 127.0.0.1

Then visit http://127.0.0.1:8731/. The opening sequence lasts about 4.1 seconds. Skip it with the on-screen control, Enter, Space, Escape, or controller A/Cross. Reduced motion is respected. Arcane and Chaos are separate choices; selecting Main menu or pressing Escape from an unobstructed game screen returns immediately to the menu without repeating the opening. Resume last game restores your most recent unfinished match in the same browser. Saved Chaos decks remain in browser-local storage. If a game dialog is open, resolve/close it first.

- `index.html` — intro and main menu (GitHub Pages entry point).
- `arcane.html` — original Arcane gameplay.
- `chaos.html` — Chaos deck workshop and match.
- `assets/` — required local illustrations, audio, shared card artwork, effects and interface scripts. Upload this entire directory along with all three HTML pages.

## Release 0.7.7

Arcane v0.6.8 and Chaos v0.5.15 use explicit high-contrast option colors.
Choose Play as Black in either game. White AI starts with a chess move and
skips casting on that opening turn. Arcane New game and Chaos Restart repeat
this behavior. Chaos now shows the same side and difficulty selectors in
the workshop and above the board. Changing sides in a match asks before
starting over, and the human keeps their deck when switching AI colors.
Changing the level in the match keeps the current position.

The updated script URLs and optional LastSpell snapshot avoid a failure
observed with a cached v0.7.5 script. A save error can no longer block the
AI scheduler or prevent leaving the board. Return to Decks opens the workshop
and preserves the last successful save. Reloading the workshop stays there.
Both modes include a short turn guide, an example countdown and expandable
rules. Chaos rules are also available during deck setup.

For local UI regression testing with Playwright and Chromium, run
`node tests/turn-controls-browser.cjs` from the project root with the game
served on localhost. Use the URL and CHROME variables described below.
See TEST-RESULTS-v0.7.7.txt for the previous release.

## Release 0.7.6: AI and saved matches

- Arcane v0.6.7 and Chaos v0.5.14 offer White AI (play Black) as well as Black AI (play White) and pass-and-play. The human side is displayed at the bottom. Choose AI difficulty 1–10; default 5. Both games allow in-match difficulty changes as of 0.7.7. Changing Arcane mode begins a new match. Chaos restart preserves both deck compositions, AI color and level.
- The shared AI strategy ranks legal moves with material, position, readiness and visible protection. Higher levels reduce randomness and add bounded lookahead. Spell choices and counterspell probability also vary. The engine remains authoritative for legal moves and spells. Search is approximate in Chaos (especially portals, temporary effects, concealed information and future spells); level labels are not Elo ratings or empirically calibrated.
- The main menu shows Resume last game when a browser-local checkpoint exists. Normal mode buttons start a new game; opening the same game URL after a refresh restores the checkpoint. Return to decks preserves the match until another match begins. The checkpoint includes board, turns, effects, hand/deck/discard, match configuration, last public spell, and history. Restored two-player hands are concealed until revealed. Mist uses its original wall-clock expiry.
- One unfinished match is saved per browser origin/profile, not per mode, account, or online device. Each committed human action and start of turn is saved. Interrupting an animation or mandatory reaction may return to the preceding completed action; an interrupted AI turn restarts from that turn's beginning. Finishing the game removes the resume entry. A storage failure leaves the previous checkpoint intact and shows a warning. Clear browser storage to remove all browser-local data (including saved decks); do not do so merely to update the game.
- The original wizard artwork remains on the menu. The match figures arrived in 0.7.8.

## Portrait deck cases

The draft and saved Chaos deck boxes use the 5:7 proportions of a playing card, retaining the original composition-based artwork, tilted perspective and visible box depth. Naming controls remain below the draft box.

## Piece appearance hotfix

This update preserves the 0.7.2 candidate gameplay and fixes duplicated inline SVG gradient identifiers in pieces. Every piece, demonstration, inspection and animated copy gets an independent paint identifier and opaque fallback. Waiting badges in both modes now match the user-provided Arcane reference style: a 20px minimum width, 13px bold numeral, two-pixel dark outline, full rune color, and lower-right placement. No piece shapes, palette, spells, timing or rules have changed.

## Refinement candidate

- Countdown badges use compact edge-positioned numbers in both modes. Chaos now displays no more than two waiting turns, matching Arcane. The internal timer remains three until the owner’s next turn begins, preserving two missed owner turns.
- Chaos restart repeats the initial two deck compositions and match mode with a fresh shuffle. Return-to-decks requests wait for any in-flight move or spell reaction and prompt before discarding the match.
- Chaos hand limit is eight, with the original five starting cards, normal draw and locked-legendary exemption. The fan offers cursor/touch surveying.
- New Deck offers Custom or Pre-built. Custom random completion covers useful schools and seeded tests confirm legal decks. Fill Remaining retains all selected quantities, even with 39 or 40 selected. Pre-built themes are fixed school-based recipes. Balance is heuristic, not yet competitively calibrated.
- Draft/saved decks use CSS perspective deck cases whose art and colors are drawn from the actual card composition. Five slots per browser (no accounts yet); legacy records beyond five are preserved in a browser-local archive key. A user must delete a deck before saving a sixth.
- Preview uses actual gameplay chess piece art, shared spell effects and sound. The positions are illustrations, not actual legality simulations. The Mist uses the existing approved WAV.
- This is a candidate, not a production-qualified release. Read WORK-PACKAGES-v0.7.2.md before progressing.

## Animated environments

Clicking Arcane Mode or Chaos Mode advances one shared, ordered rotation:

Arcane Temple → Volcanic Fortress → Enchanted Forest → Astral Realm →
Storm Citadel → Frozen Sanctum → Eternal Forge → Abyssal Kingdom →
Forgotten Necropolis → Celestial Sanctuary → Arcane Temple.

The first selection is Arcane Temple. The next selection advances regardless
of which mode is chosen. The current environment is encoded in the game URL;
refreshing, changing match settings, starting a new game, switching from Chaos
deck workshop to a match, and changing orientation do not advance the cycle.
The game uses browser-local storage, with session and return-URL fallbacks.
A direct visit to arcane.html or chaos.html (without an environment parameter)
uses Arcane Temple and does not advance the cycle.

Portrait and landscape use their own approved artwork, with animation areas
placed separately. Graphics cycles through High, Ultra, Static and Low
(click repeatedly), persists across both modes, and defaults to High.
System reduced-motion preference disables ambient motion and background event
effects. The original main-menu duel artwork is unchanged. Public existing
game effects can trigger additional environmental pulses; concealed Chaos
effects and all Mist-period reactions are excluded to preserve secrecy.
No new game rule or game-state field is introduced. Artwork remains unchanged.

If animation is unavailable, a still background is used. Files are local;
no ComfyUI, Hermes, AI model, or external network is needed.

## The Mist
Chaos has 57 distinct cards including The Mist. The Mist is a legendary, no-target illusion; a 40-card deck may contain up to two Mist cards in addition to two standard legendary cards. The spell lasts five wall-clock minutes and can be countered. It creates animated cloud arcs with opaque concealed territory and translucent revealed/own territory. Friendly pieces reveal squares they can attack, even when awaiting activation. The previously approved two-second thunder and rushing wind cue is retained unchanged. See CREDITS.md.

## GitHub
Extract the contents of the release ZIP at the **root** of the existing repository (not one folder inside it). Back up or commit any current edits first. Preserve the repository's .git directory and unrelated files. Review the diff and test locally before committing/pushing. GitHub Pages should serve `index.html` instead of launching Arcane directly.

## Verification

    node tests/ai-resume.cjs
    node tests/catalog.cjs
    node tests/refinement.cjs
    node tests/piece-art.cjs
    node tests/menu-mist.cjs
    node tests/environment-rotation.cjs

These passed for this candidate. The environment test exercises the actual rotation and
menu-link code, including 22 alternating choices across two full wraparounds,
reload, direct-link behavior, storage fallbacks, graphics persistence, intro
guard and SHA-256 verification of the 20 approved artwork files.

Optional native Canvas test (requires Node and @napi-rs/canvas):

    node tests/environment-renderer.cjs

This passed integrated adapter initialization, orientation switching, quality,
reduced motion, event handling, and lifecycle checks. The original animation
preview separately passed motion tests on all 20 scenes. The native fixture
uses a simulated DOM and is not a browser test.

Optional browser suite (requires playwright-core and a functioning Chromium
binary, plus the HTTP server above):

    node tests/menu-browser.cjs
    node tests/environment-browser.cjs
    node tests/browser.cjs
    node tests/last-spell.cjs
    node tests/refinement-browser.cjs

## Wizard checks

Run `node tests/figures.cjs` to verify all ten poses, both characters and the projected action points. The in-game exercise in `tests/wizards.js` changes the current test match and saves it. Run it only in a disposable browser profile with a fresh game at normal graphics settings. Use `?new=1` when opening each mode. The preview page runs independently of game saves.

The standard Playwright suites need a Chromium executable. Set NODE_PATH, CHROME and URL as described in DEVELOPMENT.md.
