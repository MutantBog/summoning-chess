# Summoning Chess 0.7.1 — Animated Environments

A magical chess variant. Arcane v0.6.3 and Chaos v0.5.9.

## Play

Open the repository root through an ordinary static web server or GitHub Pages. No build or runtime package install is needed.

    python3 -m http.server 8731 --bind 127.0.0.1

Then visit http://127.0.0.1:8731/. The opening sequence lasts about 4.1 seconds. Skip it with the on-screen control, Enter, Space, Escape, or controller A/Cross. Reduced motion is respected. Arcane and Chaos are separate choices; selecting Main menu or pressing Escape from an unobstructed game screen returns immediately to the menu without repeating the opening. Leaving a match ends it; saved Chaos decks remain in their existing browser storage. If a game dialog is open, resolve/close it first.

- `index.html` — intro and main menu (GitHub Pages entry point).
- `arcane.html` — original Arcane gameplay.
- `chaos.html` — Chaos deck workshop and match.
- `assets/` — required local illustrations, audio, shared card artwork, effects and interface scripts. Upload this entire directory along with all three HTML pages.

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

    node tests/catalog.cjs
    node tests/menu-mist.cjs
    node tests/environment-rotation.cjs

These passed for this release. The new test exercises the actual rotation and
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

Browser tests could not be executed here because the Chromium binary was
unavailable. Live game layout, actual mobile performance and controller-based
navigation should be checked locally before publishing. Set NODE_PATH, CHROME
and URL if needed; see DEVELOPMENT.md.
