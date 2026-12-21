# Summoning Chess 0.7.0 — The Wizard's Duel

A magical chess variant. Arcane v0.6.2 and Chaos v0.5.8.

## Play

Open the repository root through an ordinary static web server or GitHub Pages. No build or runtime package install is needed.

    python3 -m http.server 8731 --bind 127.0.0.1

Then visit http://127.0.0.1:8731/. The opening sequence lasts about 4.1 seconds. Skip it with the on-screen control, Enter, Space, Escape, or controller A/Cross. Reduced motion is respected. Arcane and Chaos are separate choices; selecting Main menu or pressing Escape from an unobstructed game screen returns immediately to the menu without repeating the opening. Leaving a match ends it; saved Chaos decks remain in their existing browser storage. If a game dialog is open, resolve/close it first.

- `index.html` — intro and main menu (GitHub Pages entry point).
- `arcane.html` — original Arcane gameplay.
- `chaos.html` — Chaos deck workshop and match.
- `assets/` — required local illustrations, audio, shared card artwork, effects and interface scripts. Upload this entire directory along with all three HTML pages.

## The Mist
Chaos has 57 distinct cards including The Mist. The Mist is a legendary, no-target illusion; a 40-card deck may contain up to two Mist cards in addition to two standard legendary cards. The spell lasts five wall-clock minutes and can be countered. It creates animated cloud arcs with opaque concealed territory and translucent revealed/own territory. Friendly pieces reveal squares they can attack, even when awaiting activation. The previously approved two-second thunder and rushing wind cue is retained unchanged. See CREDITS.md.

## GitHub
Extract the contents of the release ZIP at the **root** of the existing repository (not one folder inside it). Back up or commit any current edits first. Preserve the repository's .git directory and unrelated files. Review the diff and test locally before committing/pushing. GitHub Pages should serve `index.html` instead of launching Arcane directly.

## Verification

    node tests/catalog.cjs
    node tests/menu-mist.cjs

Both passed in the delivery workspace. The second test executes the actual menu, return-handler and relevant Chaos/Mist rules inside controlled Node VM fixtures, with simulated DOM, time and audio. These are not end-to-end browser tests.

Optional browser suite (requires Playwright and a working Chromium executable, plus the HTTP server above):

    node tests/menu-browser.cjs
    node tests/browser.cjs
    node tests/last-spell.cjs

Set NODE_PATH, CHROME and URL if needed; see DEVELOPMENT.md. These browser suites were not completed in the delivery environment because its Chromium executable was missing and cloud preview could not reach the local server. Physical iPhone Safari audio, layout and controller behavior remain to be tested. Historical maintenance notes refer to earlier versions.
