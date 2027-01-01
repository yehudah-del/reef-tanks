# Start here (instructions for the AI working on this project)

Read this file, then `STATUS.md` (current state and next jobs), before doing anything. Read `TASTE.md` before any visual work.

## What this is
Two living 3D aquariums and a viewer for their pieces, in plain HTML and JavaScript with three.js. No build step.

| page | what | live |
|---|---|---|
| `reef2.html` | Reef Room 2: one hand-designed coral reef, over 90 kinds of fish (phones show about 50 at a time and swap them, src/latefish.js) | https://yehudah-del.github.io/reef-tanks/reef2.html |
| `wreck.html` | The Wreck: a broken wooden galleon with its own corals, sharks and a moray | https://yehudah-del.github.io/reef-tanks/wreck.html |
| `tank12.html` | Twelve Fish Tank: the twelve newest fish alone over sand | https://yehudah-del.github.io/reef-tanks/tank12.html |
| `assets.html` | Asset Viewer: all 204 pieces, one at a time, from any angle | https://yehudah-del.github.io/reef-tanks/assets.html |

The two tanks are separate places. Do not blend them. They share `src/` and `models/`, so one edit can change all three pages.

## How the owner works
1. The owner is not a programmer. Use short, plain words. Say what changed on screen, not how the code did it.
2. The owner is hands-off: you do the work, the owner gives the verdict. Ask only about money, accounts, sign-ins, accepting terms, or a request that can be read two ways.
3. "Next" means: do the first unchecked line under "Next jobs" in `STATUS.md`.
4. "Can we ...?" and "how would you ...?" are questions. Answer with ideas or a plan in plain words and wait for a yes. Do not start building.
5. Before you build, say in one line what will change: the tank, the camera, a fish, or the light. A complaint about something in the tank is never answered by moving the camera.
6. An unclear complaint gets one short question: which fish, where, what does it look like?
7. Every fix that applies to both tanks goes into both, on computer and phone.
8. Find the cause before you fix. If the same method fails twice, change the method. A complaint made twice is the worst outcome.
9. Never show work you already know is weak. Look at it yourself first, close up. Say plainly what you checked and what you did not.
10. No self-praise, and no long lists of options.

## Every job, in this order
1. `git pull`. Read `STATUS.md`.
2. Find the code (map below). Search before reading: some files are over 100 KB with very long lines.
3. Make the change.
4. `npm run check` (setup below): all three pages, computer and phone, must say OK. Then **open the pictures in `shots/` and look at them**. OK only means that the page opened without errors, not that it looks right.
5. For movement, take a row of pictures a fraction of a second apart and compare them with real footage at the same pace. One still proves nothing.
6. For anything that adds shapes, pictures or shader work, compare speed before and after (limits below).
7. Update `STATUS.md`: what changed, what was checked, what is still open. New taste feedback becomes one rule in `TASTE.md`; replace the old rule, never keep two versions.
8. Commit and push to `main`. The live pages update a few minutes later, sometimes longer. Check them with `npm run check -- all pc --live https://yehudah-del.github.io/reef-tanks`, then give the owner the link. If you cannot push, say so.

For a big or risky change, work on a branch first, so the live pages keep working.

## Running it
    npm start                                             http://localhost:8080
    npm install && npx playwright install chromium        once, for the check
    npm run check                                         everything
    npm run check -- wreck.html phone                     one page, one screen
    npm run check -- assets.html pc --card big-octo       one piece (ids are in assets.json)

Double-clicking an html file does not work: the pages load their files with `fetch`. three.js comes from a CDN, so you need internet.
Run one check at a time. The tanks are heavy, and the owner's PC has 16 GB of memory.

## Map of the code
| to change | look in |
|---|---|
| Reef 2: start-up, light, colour stages, main loop | `src/main.js` (`DAY` = the colour round) |
| Reef 2: which corals, where | `src/reefdesign.js`; building and resting them: `src/world.js`, `src/rest.js` |
| Wreck: page, light, tour, places | `src/wreck.js`; corals `src/wreckgrow.js`; fish `src/wreckfish.js`; buttons `src/wreckui.js` |
| Water, fog, light patches, the shared surface shader | `src/water.js` |
| Fish movement and steering | `src/fish.js`; body building `src/fishkit.js` |
| Fish kinds: size, shape, numbers | `src/species.js`, `src/newfish.js`, `src/tenspecies.js` |
| Fish habits, with sources beside the numbers | `src/lives.js`, `src/tenhome.js`, `src/clownhome.js` |
| Mouths and eyes | `src/mouth.js`, `src/mouths.json.js`, `src/mouths10.json.js`, `src/eyes.js` |
| Sharks, moray, school | `src/shark.js`, `src/moray.js`, `src/school.js` |
| Turtle, eagle ray, cuttlefish | `src/bigs.js`; octopus (not in the tanks) `src/octo.js` |
| Clams and snails | `src/clam.js`, `src/snail.js`, `src/visits.js`, `src/poke.js` |
| Relax camera, both tanks | `src/calmcam.js`; views `src/relaxviews.js`; also `src/explorecam.js`, `src/doccam.js`, `src/fishcam.js` |
| Reef 2 buttons | `src/ui.js` |
| Sand and rubble | `src/seabed.js`, `src/debris.js`, `src/stones.js` |
| Phone versions | `src/phone.js`, `src/pack.js`, `src/phlod.js`, `src/astc.js` |
| Asset Viewer | `assets.html`, `assets.json`, `src/studio.js`, `src/fishstage.js`, `src/filestage.js` |

Most files begin with a comment on what they do and why. "Owner" in a comment is a real request from the owner: do not undo it by accident.

Useful in the browser console:
- `window.reef` / `window.wreck`: the running tank. `isReady()` says when it has opened.
- `setMood({ night: 1 })` in Reef 2 holds one colour stage (`green`, `gold`, `night`, `moon`); `setMood()` lets go.
- `reef2.html?night=0` stays on the first (blue) stage.
- `?bigs=turtle,ray,cuttle,octo&bignow` brings in the big visitors at once, octopus included.

## Traps
1. **Phones read packed files.** In Reef 2, phones take many models and pictures from `models/pack/*.bin`. If you change a file named in `src/pack_list.js`, delete its entry there, or phones keep showing the old one. The tool that makes the packs is not in this repo.
2. **Pictures have three versions.** The code asks for `name.png`; the page loads `name.webp` instead (list: `src/webp_list.js`), and phones load `name.ph.webp` (list: `src/phone_sized.js`). Change a picture = replace both. The PNG originals are not in this repo.
3. **Light versions belong to exact shapes.** `models/phlod2.bin` holds the lighter phone versions of the shapes. A changed shape no longer matches and is drawn in full, which slows phones.
4. **Saved resting places.** `models/pack/reef2_ans_*.bin` stores where the corals rest. If rocks or corals change it no longer matches, and the page works it out again: correct, but slower to open.
5. **Rocks do not move freely.** Each big rock's surface was made for its exact place, and the fish and camera maps were made around the rocks and the ship. Moving one breaks those maps.
6. **Generated files.** A file whose first line says "generated" or "written by" came from a tool that is not here. `src/softcoral.js` is one of them. Edit with care and note it in `STATUS.md`.
7. **Missing tools.** Comments name `tools/...`, `builds/...` and `.bak` files that exist only on the owner's PC. If you truly need one, ask for it.
8. **iPhone faults are iPhone faults.** Think first about memory limits, a lost graphics context, or picture size. A pass in desktop Chrome proves nothing about them.
9. **A new file must be committed.** A page that works for you but hangs for the owner is usually missing one.

## Speed limits
The owner's computer has a Quadro P620 (2 GB) at 1920x1080; the phone is an iPhone, often held sideways. Both must feel smooth. Never make either slower.
- 60 frames a second. Under 1.5 million triangles and about 150 draw calls a frame.
- The Wreck has no room to spare: take something out before adding.
- Phone download under about 40 MB. Phones never shrink pictures while running; give them a ready-made small one.
- Work per pixel costs most: no noise maths in shaders that fill the screen.
- Compare old and new on the same machine in the same session. Frame rates from a headless or software browser mean nothing.
- If an idea cannot fit, say so in one line before building it.

## Pictures, models and rights
- Use only free licences (CC0, CC BY, CC BY-SA, public domain) or pictures made for this project. Add source, author and licence to `CREDITS.md` in the same commit.
- Never copy artwork from another aquarium product.
- This repo is public: no passwords, keys, emails or private links in any file or commit.
- Never delete a model or picture because it looks unused. Ask first.
