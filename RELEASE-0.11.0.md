# Summoning Chess 0.11.0

## Playing together

Select Chaos in Multiplayer to pick a theme, a saved deck or Build a new deck before creating or joining a room. Save the new deck to return to the lobby. Arcane uses the standard fixed deck. When launching multiplayer from GitHub Pages you can opt to make your saved decks available for that browser session.

Wait is green during an opponent's turn. End Turn is yellow during your own. Turn alerts, check warnings and animated backgrounds are shared across modes. Turn on sound and interact with the page to allow browser audio. Device vibration depends on browser support.

Multiplayer pauses when a socket disconnects. Use Reconnect to Previous Match to reopen a saved seat. Guest seats belong to the same browser. Signed-in players can reconnect across devices. Spell playback requires acknowledgments from both seats before subsequent play. An interrupted presentation can replay on reconnection.

Open Match History to watch recorded turns, adjust speed and browse previous actions. On small displays look under Game. Recordings start with this release. Hidden spells and fog conceal private details.

## Rules

Ordinary waits display 2 immediately, then 1 and 0 on successive owner turns. Kings never wait. Declining immediate Haste from Slow adds it to your hand. Phantom lasts until the enchanted piece moves.

Meteor strikes three horizontal squares centered on files B–G, including friendly pieces. Kings and queens are immune. Phoenix Rising secretly binds to one friendly non-king. When captured it returns on its square and the attacker is destroyed. A king's attempt reveals the enchantment and leaves the move available.

Portal connects two empty squares for six turn starts. Either player can exit ready and take a free step to an empty adjacent square. Magical entry preserves an unused move. Ordinary entry spends it.

Chaos Storm clears enchantments and waits. Pawns avoid opposing back ranks. Each player chooses their home-rank promotions with queens first. Pawns stay put when all limits are full.

## Verification

Run npm test and node tests/environment-rotation.cjs. The online browser test also needs Playwright and a Chromium executable. These checks cover the local server and rules. Device-specific sound, haptics and interrupted mobile connections warrant a two-phone playthrough.
