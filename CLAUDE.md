# Dino Go

Learning game for my kid: Pokémon-Go-style dinosaur catching. Maths battles weaken wild dinos; spelling catches them; a dino book shows stats and facts.

## Private details stay out of the repo
This repo is meant to be public. Their age and any other personal details about them live in CLAUDE.local.md (git-ignored, on this computer only). Read it, design for it, but never write their age, name, school or similar into a committed file, commit message or published page. Keep committed text gender-neutral: "my kid", "they", "the player".

## Files
No build step: the game is plain files, opened in a browser.
- game/index.html: the screens (markup only) and the list of scripts, loaded in order. game/style.css: page basics, question pictures and the grown-ups' form. game/valley.css: the design system and the battle screen. game/screens.css: every other screen (see Design system).
- game/js/: the code, one file per part of the game. They are plain scripts sharing globals, so **order matters**: a file can only use, at load time, what files above it in index.html define (calls inside functions are fine). Load order: data/species, data/boxes, state (save, helpers), ui (icons, fit-to-box helpers), pictures, sound, scenes (which place a screen shows), stage (draws the scenery, stands the dinos on the ground), screens, growth (levels, moves), rules, encounter, maths-y1, clues, maths-y2, maths (makeQ, skills, retry), battle-fx, battle, data/words, data/sentences, catch, spelling-battle, book, parent (grown-up screen), cloud (sync), boot.
- game/js/kiki/: the Kiki voice (a worker script, the voice model as three base64 text files, its runtime). Built and third-party files: don't edit or format them; the source and rebuild steps are in tools/kiki/worker-entry.js. sound.js starts the worker and falls back to the device voice. NOTICE.md there lists each third-party part and its licence (eSpeak NG inside the worker is GPL-3.0), with the licence texts in licenses/: keep it up to date if the bundle changes.
- game/js/rules.js: the battle rules with no screen code (adaptive level, super meter, shield, retry queue, damage). battle.js does the animation, speech and saving around them. Put new game rules here so they can be tested.
- game/js/data/: species facts, word lists and the spelling sentences. Kept compact (one item per line) and left out of Prettier.
- tests/run.js: `node tests/run.js` (no installs). Plays thousands of pretend questions and battles: every question's answer is a choice, no repeated choices, every question has a clue, each kind always shows the same number of buttons, every battle takes exactly S.hits right answers, misspellings are never real words, two-device save merging keeps every dino, saves are cleaned on load. **Run it before publishing**; add a test for any new rule or generator kind. tests/harness.js loads the game's scripts in Node with a fake page.
- Formatting: `npx prettier@3.3.3 --write "game/js/**/*.js" "game/*.css" tests/*.js` (settings in .prettierrc.json; data files, HTML and Markdown are skipped).
- game/dinos/NN_name.webp (cut out of its white background; what the game loads) and NN_name_attack.webp (attack pose, swapped in during the battle lunge). NN_name.jpg is the 512px source. Ids match SPECIES in js/data/species.js.
- All game art must face RIGHT (their dino is drawn as-is on the left; the wild dino is flipped). Mirrored because the Gemini art faced left: 08_pachycephalosaurus (normal only) and 16_amargasaurus (attack only). Judge facing by where the head and eyes point, not the body: the normal Amargasaurus has its neck on the left but looks right, so it is NOT mirrored. Mirror again if you regenerate them from assets/, and check the facing of every new dino.
- Make cut-outs with `python3 tools/cutout.py` (needs Pillow + numpy), then run `python3 tools/boxes.py`: it rebuilds js/data/boxes.js, which stands each dino on the ground in battles.
- assets/dinos/NN_name.jpeg (+ _attack.jpeg): full-size originals. assets/style-reference/style-sheet.jpeg: the style all dinos copy. assets/dino_prompts.md: the 40 dinos with types and image prompts. All 40 have art (standing + attack).
- assets/originals/: the original Gemini downloads. Don't delete them.
- docs/GAME-RULES.md: how each part works and why (maths levels, question pictures, clues, spelling, voice, levels and growth, battles). Read the relevant section before changing that part, and update it when the behaviour changes.
- docs/BACKLOG.md: open ideas and fixes. Read it before planning a new feature and tick items off when they ship. docs/DESIGN-05.md: the battle design.

## Design system: "Living valley" (redesign started 2026-12-31)
Status: every screen is done and live since 2027-01-01. Not yet tried on a real iPad. Why each choice was made: DECISIONS.md.
- Every screen is a `.stage` (scenery and dinos) above a `.dock` (buttons), inside `.valley.vs`. Its scenery is drawn by a function listed in DRAW (js/scenes.js), which runs again when the iPad is turned.
- One `.v-btn.go` (orange) per screen: the obvious thing to press.
- makeSpot() makes a dinosaur with its shadow, makeCell() one with its name under it (or a shadow if not caught), dress() paints the scenery.
- The replay button reads `AGAIN` (js/screens.js): set it whenever a screen says something.
- Ink outlines like the dinosaurs' own: `--v-ink`, 5px, with a solid drop below. Colours are the `--v-*` variables at the top of valley.css.
- One panel (`.v-panel`), one round button (`.v-round`), one icon set (`icon()` in js/ui.js, or `data-ic="home"` in the markup). No emoji.
- Lilita One (`--v-display`) for numbers and short shouts; Andika for anything they read.
- The yellow replay button is always bottom left, home always top left. Tap targets are at least 64px, with answers along the bottom.
- Text never gets cut off: use fitText() for names and fitBox() for a question in its panel.
- Move a dinosaur with move() in battle-fx.js, so its ground shadow follows and reduced motion is respected. Sizes and feet come from stand() in stage.js.
- Never edit the original art; make copies.

## Try it on an iPad (same Wi-Fi)
`python3 tools/serve.py`, then open http://<this Mac's name>.local:8140 on the iPad (add /try to start with some made-up dinosaurs). (8123 belongs to another project.) That address has its own empty save: it can't see or change the real one, which lives in the live artifact.

## Live version
Published as a claude.ai artifact (opened on their iPad): https://claude.ai/artifact/Te5KgkGw2tJm9iyCkh8PDM
Publish game/index.html as the page with style.css, valley.css, screens.css and every js/ file in `files` (same paths), plus any changed dino art. The js/kiki/ files only need sending when they change (they are about 46 MB); if the model changes, bump `version` in kiki-manifest.json so devices fetch it again. Run the tests first.
The redesign went live 2027-01-01 as version 1798734422-fc3d. The version before it, to go back to, is 1794414027-d632 (same game files as commit 735dee9). Republishing never touches the cloud save, but back it up (read only) first and compare after.
On a home screen, claude.ai sets the name (the artifact's title) and the icon (from its own set, no dinosaur). The page can't change them.
The link to share is https://josiahlau.com/dino-go: a page in Josiah's website repo with its own preview picture and description, which forwards to the live game by script. If the game's address changes, change it there too. For the claude.ai link itself, link previews (WhatsApp and so on) show game/thumb.png (1200x630, named by the artifact-thumbnail tag in index.html) and the artifact's title. claude.ai repeats the title as the description and ignores the page's description tag. Don't call the game "free" (Josiah, 2027-01-01).
To add a dino: add it to SPECIES (js/data/species.js), put its 512px .jpg in game/dinos/, run `python3 tools/cutout.py game/dinos/NN_name.jpg`, make the attack pose, run the tests (they check both .webp files exist), and publish the new .webp files with the page.

## Gotchas
- Never name a class "big": .big is the orange button style (a "cubes big" class turned the ones into an orange pad in v27).
- Hits must stay smooth and clean: pictures.js gets each attack picture ready (decoded) before the hit and keeps it, and effects in sound.js are notes, never random noise (it sounded like static). Cut-off speech fades out. See DECISIONS.md, "Hits: smoothness and sound".
- Any new question generator needs a hint ({html,say}, the answering step shown as "?"), and anything with tens or things to count follows the picture rules in docs/GAME-RULES.md (rows of 5, hidden running-count labels, checked at worst case on a phone).
- Skill keys use the generator name (index for unnamed level 1-3 lambdas), so keep QUESTIONS order stable.
- New save settings go in defaultSave()/normalizeSave() (js/state.js). New per-dino fields also need mergeSaves (js/cloud.js), which only keeps xp/wins/caught/t.
- Swallowed errors log `console.warn("Dino Go:", …)`; the game keeps going rather than stopping a child mid-battle.

## Rules
- Designed for a young child: every instruction spoken aloud (say() in sound.js: the Kiki voice, or the device's speechSynthesis until it has loaded), big buttons, difficulty adapts.
- Battles: each round the wild dino winds up a move, they pick one of their 3 moves (1, 2 or 3 stars: easier / their level / harder question), then answer. Right = their dino hits; wrong = the wind-up lands. Every battle takes exactly S.hits right answers. Details, the super meter and fainting are in docs/GAME-RULES.md.
- The fun facts in SPECIES were checked against Wikipedia on 2026-12-31. Two dates differ from it and stay as they are (Josiah, 2027-01-01): see DECISIONS.md.
- Later scope: printed track cards (fill-in-the-blank words), NFC, evolution, raids, Cantonese.
- Keep it simple but complete (Josiah, 2027-01-01). Exploring (a map to walk around) is dropped: don't plan or suggest it. See BACKLOG C1.
- Test every layout change at iPhone size (about 428x660 visible inside the claude.ai viewer) as well as iPad.
