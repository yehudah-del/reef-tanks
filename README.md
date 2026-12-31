# Reef Tanks

Three 3D pages in plain HTML and JavaScript. No build step, no framework, no login. three.js 0.164.1 comes from the jsDelivr CDN through the import map in each page.

Working on this with an AI? It should read `AGENTS.md` first, then `STATUS.md` and `TASTE.md`.

Live: https://yehudah-del.github.io/reef-tanks/

| page | what it is | starts in |
|---|---|---|
| `reef2.html` | Reef Room 2: a living coral reef tank | `src/main.js` |
| `wreck.html` | The Wreck: a sunken galleon with fish | `src/wreck.js` |
| `tank12.html` | Twelve Fish Tank: the twelve newest fish alone | `src/tentank.js` |
| `assets.html` | Asset Viewer: every fish, coral, shell and wreck piece alone in 3D | inline script + `asset_*.html` |

`index.html` links to all three. The pages share `src/` and `models/`, so a change there can affect more than one page: check all three.

## Run it
The pages load modules and models with `fetch`, so opening a file by double click does not work. With Node installed:

    npm start          (then open http://localhost:8080)

`npm run check` opens every page and reports errors; setup is in `AGENTS.md`.

## Where things are
- `src/world.js`, `src/reefdesign.js`: corals, rocks and where they sit
- `src/fish.js`, `src/species.js`, `src/lives.js`: fish bodies, kinds and behaviour
- `src/water.js`: light, water and colour
- `src/ui.js`, `src/explorecam.js`: controls and camera
- `src/phone.js`, `src/pack.js`: phone versions
- `asset_room2.html`, `asset_wreck.html`, `asset_fish.html`, `asset_file.html`: the stages the Asset Viewer opens inside itself; they run the real tank code
- `assets.json`: the Asset Viewer's list of pieces

## Good to know
- Pictures are WebP. The code asks for `name.png` and `src/phone.js` swaps in `name.webp` using the list in `src/webp_list.js`. Phones get `name.ph.webp` (list: `src/phone_sized.js`).
- Phones read many models and pictures from `models/pack/*`, not from the single files. After changing a packed file, open the page with `?pack=0` to see the change on a phone, or take the file off `src/pack_list.js`.
- Both tanks must stay smooth on a phone and on a modest graphics card.
- Comments in the code mention tools, notes and backup files that are not part of this copy.

## Credits
Third-party photos, scans and clips are listed with author and licence in `CREDITS.md`. Keep that file with any copy.
