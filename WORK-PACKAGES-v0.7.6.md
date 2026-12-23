# Release 0.7.6 — Work allocation and owner acceptance

## Completed by ChatGPT
- Audited both game engines for AI-side assumptions, including controller,
  privacy, Counterspell, Mist, deck assignment, history and restart.
- Designed and implemented a shared bounded AI strategy, levels 1–10.
- Implemented browser-local last-match checkpoints and main-menu resume.
- Produced the release ZIP, manifest and deterministic test evidence.

## Deterministic software in the release
No inference model, GPU job, network or Hermes agent runs during play.
Both engines retain the same authoritative move/spell validation.
The shared AI ranks legal moves and chooses spells. Checkpoint state is
serialized on committed human actions and turn boundaries; startup restores
rather than draws again. The five saved Chaos decks are unaffected.

## Local QA agent actions (optional; no deployment)
Start the QA profile:
    hermes -p quality-assurance
Recommended ChatGPT model: GPT-6.2 Sol high (or GPT-6.3 Astra medium if available).
Hermes verifier: use the qualified supervised cloud profile for first acceptance;
use the local Qwen3-Coder-30B-A3B profile for supplementary deterministic runs.

In the actual repository, check git status without a pager. Verify the SHA
manifest and run node tests/ai-resume.cjs plus all deterministic tests from
README. With a working Chromium and local HTTP server, check:
1. Arcane and Chaos: play either side at levels 1, 5, 10; confirm board
   rotation, White AI opening, hidden hand, correct spell actor, controller
   selection, promotion, end turn, and no stalls after Counterspell.
2. Chaos restart as Black with AI level 10; exact deck compositions and level
   preserved, decks reshuffled, White starts.
3. AI and pass-and-play in both modes: move a piece, cast, discard, exit,
   reload and resume; verify no extra card draw or countdown tick.
4. Leave during a teleport, a spell, an AI turn and a reaction; confirm
   restoration from the prior completed checkpoint. Verify a new match
   replaces the old resume entry, completion removes it, and the deck library
   remains unchanged. Verify browser-local storage failure warning.
5. Inspect responsive layout, hand fan, badge appearance and prior deck boxes.
Report evidence and defects; no Git push until the owner approves.

## Next creative milestone — true 3D wizards
Separate original asset-development package: use the two approved menu wizard
designs as references. Create distinct rigged low-poly or optimized stylized
3D models, textures/materials, ten candidate idle/stance animations plus
piece-move, casting and recovery animations. Validate the models and animations
in a lightweight test scene before integrating a render layer. Connect action
events from both existing engines to hand/staff emitters so cast effects
originate from the correct wizard, without changing game state or leaking
hidden spells. Use deterministic animation scheduling and quality fallback.
Do not substitute flat sprites and claim they are rigged 3D models.

Creative modeling and rigging: ChatGPT design and Hermes/Blender asset actions.
Deterministic code: animation state machine, board-space coordinates, spell
emitters, reduced-motion and low-quality performance fallback. QA: mobile
frame rate, visual fidelity, timing and privacy. Prefer downloadable asset
packages and deterministic setup scripts; no use of GPU until scheduled.
