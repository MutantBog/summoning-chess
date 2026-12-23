# Summoning Chess — development work packages
**Owner:** Daniel and his brother • Baseline: release 0.7.1 • Candidate 0.7.2

## Operating principle
Use deterministic software wherever possible and AI wherever necessary.
Run the actual chess/spell engine, deck composition, match persistence,
animation playback and validation in ordinary deterministic browser code.
Use Hermes for repository-aware inspection, browser/device verification,
design judgment, creative production and implementing environment-specific
integration only when it is the efficient route. Do not run an inference model
during actual gameplay. Do not publish any candidate to GitHub Pages
until the owner verifies it.

Prior decisions recovered from the user's game discussions: non-king pieces
must miss two of their own turns, activate on the following owner turn, and
remain ordinarily uncapturable while waiting. Preserve king exceptions,
Counterspell chain/reactive timing, card limits, hidden effects, the five
starting Chaos cards, Black Hole/Apocalypse lock and hand exemption, The
Mist's wall-clock duration, original sound/art, and all backgrounds.
New requirements override the hand maximum and visible saved-deck limit.

## Ownership and sequence

### SC-R01 — Refinement candidate (ChatGPT + deterministic software)
Delivered in this ZIP:
- Countdown rendering, half-size badges, restart with same deck compositions
  and fresh shuffle, safely deferred leave match, eight-card maximum.
- New Deck > Custom or Pre-built, seeded school recipes, balanced random and
  fill remaining, saved deck cases, max five browser-local records and
  legacy archive, CSS fan and hover/touch selection.
- All workshop previews use board chess piece art and shared spell FX/audio.
- Tests and release evidence. Local real-browser testing is NOT yet passed.
No changes to existing spell rules, animated background assets or original
card art/sound definitions.

### SC-QA01 — Local verification and owner acceptance (Hermes QA)
Run on Omarchy, before integrating further work:
```bash
hermes -p quality-assurance
```
Recommended ChatGPT: GPT-6.2 Sol high or GPT-6.3 Astra medium (if available).
Hermes: GPT-6.3 Astra medium initially; later qualify a local Qwen3-Coder-30B
profile with 65k context, not as the sole verifier of first release.
Instruction: In the actual Git repository, inspect branch/status and compare
installed 0.7.1 against candidate 0.7.2. Do not overwrite uncommitted work.
Use a separate test checkout or backup first. Run all deterministic tests and
the existing browser suite plus tests/refinement-browser.cjs with functioning
Chromium. Record actual pass/fail and reproduction/video or screenshots.
On iPhone, verify 8+ temporary cards and horizontal finger survey without
accidental casting/discard; verify tapping/holding, opponent hidden hand,
controller LB/RB inspection, focus and card navigation. On desktop verify
hover stays stable from left to right and right to left. Verify saved deck
case visibility, naming, five-slot limit, migration, delete and page reload;
verify colors of actual pieces, all 57 spell demos, visible effects and
speaker playback. Test restart and return while AI is scheduled/running,
during a counterspell dialog, pass-and-play, and after checkmate. Confirm
no spell targeting/rule regression. Record whether half-size badges are
sufficiently readable. No Git push until approval.

### SC-AI02 — White AI + difficulty 1–10 (ChatGPT software design;
deterministic runtime; developer integration and QA)
```bash
hermes -p website-developer
```
Recommended ChatGPT: GPT-6.2 Sol high or GPT-6.3 Astra high if available;
Hermes local Qwen3-Coder-30B-A3B Q4_K_M, 65,536 context, if used for local implementation.
First design: replace every hard-coded AI side with explicit human/AI sides,
in both Arcane and Chaos. Audit board orientation, deck assignment, turn
scheduler, Counterspell prompts/chain handling, Mist visibility (including
assets/interface/mist.js), Last Spell, game history, hand/discard, controller
navigation and animations. On White AI, human sees Black at the bottom,
White AI opens the match automatically and cannot see the human hand or
hidden magic. Preserve pass-and-play behavior.

Build a pure deterministic chess variant move/spell decision engine separate
from DOM/audio. Possible approach: enumerated legal moves and legal spell
targets, heuristic evaluation using material, king safety, readiness,
mobility, position and spell utility; bounded search, transposition caching
and optional seeded randomness, with greater effort for stronger levels.
Use the real variant rules (not standard chess Stockfish without adaptation).
Set difficulty 1–10 via match setup, persist selection and use it for restart.
Levels must differ measurably, not merely display labels. Allocate a time
budget per move to preserve mobile response; if necessary run computation
in a Web Worker. Prioritize stronger check response and useful spell timing;
evaluate against a fixed-seed suite, both colors, both modes. No asserted Elo
or perfectly monotonic strength until measured. Test 200+ games initially,
then 500+ per mode as optimization permits. Reject illegal moves or secret
knowledge at every level.

### SC-SAVE03 — Match persistence (ChatGPT deterministic software; developer
integration, QA)
```bash
hermes -p website-developer
```
Recommended ChatGPT: GPT-6.2 Sol high; Hermes local Qwen3-Coder-30B 65k.
On main menu, show one prominent Resume Last Game button only when a valid
unfinished snapshot exists, plus optional timestamp/mode and AI/human type.
Retain separate New Arcane/Chaos choices; starting a new match can confirm
replacement of a previous unfinished save. Single last game per browser,
either mode, AI or pass-and-play. Restore exact state including turn, board,
cooldowns, effects, decks/hands/discards, hidden information, history, spell
usage, AI side/level, original deck configurations, and environment.
Use versioned serialization and validation, commit on every completed
move/spell/turn/discard (not only unload), and flush on navigation,
visibilitychange and pagehide where possible. Store last safe committed
snapshot on interruptions; support mandatory reactions without allowing
half-resolved spell or duplicated draws. Preserve wall-clock Mist expiry;
do not reset its timer after resume. Recreate DOM and transient effects
without running begin() twice. With local pass-and-play, resume privately
with the hand covered. AI resumes if next legal action is the AI's. Invalid
or unsupported snapshots must not crash the game or replace good data.
Test page reload, menu/Escape, OS close, interrupted reaction and promotion,
midturn after spell, terminal game, both colors, both modes, malformed storage
and disabled/quota-limited storage. Clear only finished/explicitly discarded
snapshots. Keep deck storage independent.

### SC-WIZ04 — 3D wizard avatars (ChatGPT creative direction; deterministic
animation/lifecycle; Hermes designer/developer on local asset pipeline)
```bash
hermes -p website-builder
# After design approval and releasing the GPU:
hermes -p website-developer
```
Recommended ChatGPT: GPT-6.2 Sol high for visual and technical design;
Hermes designer Inkling-2-Mini 65k if locally qualified or GPT-6.3 Astra
for first creative iteration; developer Qwen3-Coder-30B 65k. Use the owner's
GPU scheduling policy: do not run Qwen/Inkling and ComfyUI concurrently on
the RTX 5060 Ti 8 GB. Inspect whether Blender and a compatible WebGL renderer
are present before selecting the local workflow. Use CPU where practical.

Real 3D, not a flat cutout masquerading as an avatar:
reference assets/menu/duel.webp. White wizard: long silver hair and beard,
ivory robes with gold embroidered trim, cyan crystal and gilded staff.
Black wizard: dark flowing hair and beard, black/violet robes, gold and
purple ornament, violet orb staff. Produce original low-poly/optimized
rigged GLB or glTF models with texture atlas and humanoid bone rig; no
external asset dependency without licensing verification. Get owner approval
on a side-by-side still and short action preview before final production.

Ten idle stances (with smooth transitions, not continuous distractions):
1. staff grounded and breathing; 2. staff lifted; 3. hand clasped;
4. studying the board; 5. looking at opponent; 6. stroking beard/thinking;
7. resting weight on one leg; 8. subtle robe/staff adjustment;
9. tracing a dim rune; 10. returning to ready stance.
Action clips (separate from idle): reach/gesture toward origin and destination,
ordinary move, capture, cast directed spell, area spell, protected/secret
spell neutral gesture, counterspell reaction, check alarm and win/loss.
Use event-driven hooks around existing committed moves/casts; emit particles
and beam origin from wizard hand/staff anchor, respecting hidden spells and
Mist. Counterspell chains must serialize cues. Give human and opponent
correct avatars; pass-and-play orientation changes must swap presentation
without swapping identities. No action or avatar animation can determine
rule results. Pause offscreen or with reduced motion/static mode; gracefully
fall back on low-performance/mobile/unavailable WebGL. Do not cover board,
hands, or left/right spell info rails. Benchmark desktop + iPhone, actual
load and frame rate before including in production. Keep the approved 2D
board style. Do not begin converting chessboard itself to full 3D.

### SC-QA05 — Release gate
```bash
hermes -p quality-assurance
```
Review each subsequent version independently, run regression and accepted
simulation fixtures, collect failures, ensure all version labels and See
updates popup agree. Owner verifies playability and approves GitHub publish.
No local action, model training or publication has been performed by ChatGPT
on the owner's Omarchy machine for this candidate. The QA agent should
report evidence rather than only claim success.
