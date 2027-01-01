# Summoning Chess 0.12.0

Arcane 0.6.15 and Chaos 0.5.24 share turn completion with the online server. After moving, keep the turn while a playable spell, bonus action or mandatory choice remains. Counterspell alone does not hold the turn open.

Chaos adds Break Hades, which spends the move to escape mate by capturing a safe checking attacker. On Guard replaces Guardian and secretly counters the next area or Legendary cast. Mist tracks five chess moves per side. Recasting resets both counts. Ward protects against enemy non-Legendary effects for four turn starts. Mirror Image follows the disguised pieces. The workshop includes updated previews and Save Deck for multiplayer.

Undead Legion is the multiple-pawn Necromancy spell that returns vulnerable waiting pieces. Raise Dead and Army of the Fallen return active pawns. Existing decks that exceed new limits need editing before starting new matches.

Run npm test with Node 24 and the ws dependency. The release12 suite exercises every card with seeded positions and checks names, art, effect definitions and sounds. These checks do not assess the quality of playback or controller feel on physical devices. Reload both clients together before resuming a match.
