# Credits for third-party pictures and clips

Every downloaded file used by the project, with source, author and licence. Free licences only
(CC0, CC BY, CC BY-SA, public domain).

| File | Source | Author | Licence | Changes |
|---|---|---|---|---|
| `ref/pics/emperor.jpg`, `ref/pics/emperor_cut.png` (owner's pick 2026-11-10, candidate 020) | https://commons.wikimedia.org/wiki/File:Emperor_Angelfish_(Pomacanthus_imperator).jpg (from https://www.flickr.com/photos/nostri-imago/3367312784/) | nostri-imago (Flickr) | CC BY 2.0 | Downloaded at original size (1600 px); `_cut` has the background removed (rembg birefnet-general). No other changes |
| `ref/pics/rejected/emperor_redsea_delso*.jpg/png` (rejected by the owner, not used) | https://commons.wikimedia.org/wiki/File:Pez_%C3%A1ngel_emperador_(Pomacanthus_imperator),_mar_Rojo,_Egipto,_2023-04-17,_DD_104.jpg | Diego Delso (delso.photo) | CC BY-SA 4.0 | Cropped and scaled to 2400 px; background removed |
| `ref/candidates/emperor/*` (candidates, not used unless picked) | see `ref/candidates/emperor/SOURCES.md` | various | CC0 / CC BY / CC BY-SA / PD | Background removed in `_cut.png` |

Note: CC BY-SA means anything that ships this picture or a texture made from it must credit the author and carry the
same licence.

## Emperor: head-on and top views (step 3, 2026-11-10; shape, face colours and pectoral fin only)
- `ref/pics/emperor_front_cut.png` (from `ref/candidates/emperor_views/v056.jpg`): "Pez ángel emperador (Pomacanthus imperator), Mahé, Seychelles, 2025-09-10, DD 183", Diego Delso, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Pez_%C3%A1ngel_emperador_(Pomacanthus_imperator),_Mah%C3%A9,_Seychelles,_2025-09-10,_DD_183.jpg . Cut out (rembg); face colour-matched to the side photo; pectoral fin stretched into the skin.
- `ref/pics/emperor_top_cut.png` (from `v085.jpg`): "Pomacanthus imperator 263477735", fishhead, CC0, https://commons.wikimedia.org/wiki/File:Pomacanthus_imperator_263477735.jpg . Cut out; only the measured width profile is used.
- Gemini merged side picture (one try, from photos 020, 180, 173 and the video target): scored worse than photo 020, not used (`ref/pics/rejected/emperor_gemini_merged.png`).

## French angelfish (owner's pick 2026-11-10: candidate v030, banded juvenile/subadult form as in the video)
- `ref/pics/french.jpg`, `ref/pics/french_cut.png`, `ref/pics/french_src.png` (from `ref/candidates/french_all/v030.jpg`): "French Angelfish, Cuba imported from iNaturalist photo 61807393 (cropped)", Paul Prior, CC BY 4.0, https://commons.wikimedia.org/wiki/File:French_Angelfish,_Cuba_imported_from_iNaturalist_photo_61807393_(cropped).jpg . Background removed (rembg birefnet-general) in `_cut`; `_src` is the same crop with background. No other changes.
- Other candidates: see `ref/candidates/french_all/SOURCES.md`.
- `ref/pics/french_front_cut.png`, `french_front_src.png`: iNaturalist observation 221701956, photo 392635957, https://www.inaturalist.org/photos/392635957 , (c) Dan Schofield (djscho), CC BY 4.0, banded juvenile French angelfish, near head-on view from slightly above. Background removed (rembg birefnet-general), cropped; `_src` = same crop with background. Original in `ref/candidates/french_inat/i35.jpg`.
- `ref/pics/french_top_cut.png`, `french_top_src.png`: iNaturalist observation 322458627, photo 583329713, https://www.inaturalist.org/photos/583329713 , (c) Jan Ebr & Ivana Ebrova (opisska), CC BY 4.0, banded juvenile seen from above with one pectoral fin spread. Background removed (rembg birefnet-general), cropped; `_src` = same crop with background. Original in `ref/candidates/french_inat/i8.jpg`.
- `motion/clips/french_sexstriatus_480p.webm`: "Pomacanthidae - Pomacanthus sexstriatus", Hectonichus, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Pomacanthidae_-_Pomacanthus_sexstriatus.webm (480p transcode). Motion reference only (different species, same genus).
- `ref/pics/french_front_cut.png` / `_src.png` were downscaled to 900 px on the long side (the trace ran out of memory on the 2019 px original); no other change. Full size: `ref/candidates/french_inat/i35.jpg`.
- `ref/pics/rejected/french_top_*.png` (iNat 583329713, Jan Ebr & Ivana Ebrova, CC BY 4.0): REJECTED as top view, not used (tail fin, not a pectoral, is the spread fin; head at the narrow end). Candidate list: `ref/candidates/french_inat/`.
- CORALS (2026-11-11). Used in the reef:
  - Elkhorn SHAPE (traced branch tree, `src/coral_elkhorn.js`): "CuernoDeAlce JanPaulZegarra (6947865574).jpg", U.S. Fish and Wildlife Service Southeast Region, public domain, https://commons.wikimedia.org/wiki/File:CuernoDeAlce_JanPaulZegarra_(6947865574).jpg. Cut-out in `ref/candidates/coralcut/elkhorn_v124_cut.png`.
  - Elkhorn SKIN `models/coral_elkhorn.png` / `_bump.png`: "Acropora palmata 338807344.jpg", Pauline Walsh Jacobson, CC BY 4.0, https://commons.wikimedia.org/wiki/File:Acropora_palmata_338807344.jpg. Changes: 130 px crop at (225,225), lighting evened, made seamless, colour gain/saturation calibrated to the video, scaled to 512 px.
  - Carpet anemone SKIN `models/coral_carpet.png` / `_bump.png`: "Stichodactyla haddoni 01 by Line1.JPG", Liné1, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Stichodactyla_haddoni_01_by_Line1.JPG. Same changes (300 px crop at (200,190)). CC BY-SA: credit and same licence for anything shipping this texture.
  - Carpet anemone SHAPE numbers: "Stichodactyla haddoni, Chaloklum.jpg" (top view) and "Stichodactyla haddoni, Amphiprion polymnus.jpg" (side view), Chaloklum Diving, CC BY 3.0 (pages in `ref/candidates/carpet2_all/SOURCES.md`). Only measured numbers are used.
  - All other coral candidates: `ref/candidates/{elkhorn_all,carpet_all,carpet2_all}/SOURCES.md` (not used).
  - UPDATE (second build, same day): Elkhorn SKIN is now the shape photo itself (USFWS, public domain, above) as `models/coral_elkhorn_photo.png` / `_photobump.png` (colour casts removed, base colour solved to the video); corallite DETAIL `models/coral_elkhorn_detail_bump.png` from "Acropora palmata 416602114.jpg", Pauline Walsh Jacobson, CC BY 4.0, https://commons.wikimedia.org/wiki/File:Acropora_palmata_416602114.jpg (280 px crop at (300,210), brightness detail only). `models/coral_elkhorn.png` (from 338807344) is no longer used.
  - Carpet SKIN `models/coral_carpet.png` now from the full-size original of "Stichodactyla haddoni 01 by Line1.JPG" (Liné1, CC BY-SA 3.0, 3072 px, `ref/candidates/carpet_full/v009_full.jpg`), 500 px crop at (600,340), brightness detail only.
  - THIRD BUILD (2026-11-11, Fable's advice): Elkhorn SHAPE + SKIN now from "Acropora palmata 338807340.jpg" (v059), Pauline Walsh Jacobson, CC BY 4.0, https://commons.wikimedia.org/wiki/File:Acropora_palmata_338807340.jpg (outline traced, the photo's own fine brightness detail as skin, a squirrelfish in front of the base painted over with the nearest coral pixels, base colour solved to the video). The v124 (USFWS) and v089 files are no longer used in the reef.
  - Carpet TENTACLE MAP `models/coral_carpet_tent.png`: tentacle positions and sizes detected in the full-size "Stichodactyla haddoni 01 by Line1.JPG" (Liné1, CC BY-SA 3.0), drawn as domes (`tools/tentacle_map.py`). Colours are numbers measured from the reference video.

## Smithsonian 3D scans (coral step 0, white bush proof, 2026-11-11)
Licence of each record read on its 3d.si.edu page ("CC0"). Files fetched only from 3d-api.si.edu.

| File | Source | Specimen | Licence | Changes |
|---|---|---|---|---|
| `ref/scans/bush/14eb9321-150k.glb` -> `models/coral/bushscan0*` | https://3d.si.edu/object/3d/pocillopora-damicornis-caespitosa:14eb9321-2308-4878-8adb-831d078ba0b0 (file usnm_81450-150k-1024-low.glb) | Pocillopora damicornis caespitosa, USNM 81450, NMNH Invertebrate Zoology, Smithsonian Institution | CC0 | turned upright, base cut flat, decimated, maps baked |
| `ref/scans/bush/5dbbb9af-150k.glb` -> `models/coral/bushscan1*` | https://3d.si.edu/object/3d/pocillopora-damicornis:5dbbb9af-2a48-4665-839e-e66faf13ff85 (file USNM_44359-150k-1024-low.glb) | Pocillopora damicornis, USNM 44359, NMNH Invertebrate Zoology, Smithsonian Institution | CC0 | base cut flat, decimated, maps baked |
| `ref/scans/bush/thumb/*.glb` (81 candidates, 20 k thumbs, used only for ranking) | see `ref/scans/bush/SOURCES.md` | NMNH Invertebrate Zoology | not checked one by one (not used in the reef) | none |

## Smithsonian 3D scan, lobed brain (CORALS-NEXT job 3b, 2026-11-12)
Licence read on the record page in the built-in browser: "CC0". Files fetched only from 3d-api.si.edu, no account.

| File | Source | Specimen | Licence | Changes |
|---|---|---|---|---|
| `ref/scans/lobo/thumb/7b0bcf89.glb` -> `models/coral/lobo0.glb` (+ `lobo0_card*.png`) | https://3d.si.edu/object/3d/mussa-cactus:7b0bcf89-4494-4f39-a507-ba4dae0f21d2 (file Mussa_cactus-20k-thumb.glb), record nmnhinvertebratezoology_21009 | Mussa cactus Dana 1846, USNM 44 (holotype), Fiji, U.S. Exploring Expedition 1838-1842, NMNH Invertebrate Zoology, Smithsonian Institution | CC0 | museum plinth cut off (base 27 % of height), height normalised; colour replaced by the video-solved table |
| `ref/scans/lobo/7b0bcf89-150k.glb` (tried for the MASSIVE path, not used) | same record, file Mussa_cactus-150k-1024-low.glb | same | CC0 | none |
| `ref/scans/lobo/thumb/{1b636045,7150e0d7,fe338475}.glb`, `ref/scans/turb/thumb/*.glb` (candidates only, not used) | see `ref/scans/lobo/catalogue.json`, `ref/scans/turb/catalogue.json` | Lobophyllia wellsi, Mussa costata, Mussa multilobata; Turbinaria sp., Gemmipora brassica | not checked one by one (not used) | none |

## Lobed brain PHOTO SKIN try (CORALS-NEXT job 3b, 2026-11-12, variant lobo0P, not in the reef)
Wikimedia Commons, licence read from each file's page metadata (tools/commons.py); no account.

| File | Source | Author | Licence | Changes |
|---|---|---|---|---|
| `ref/pics/loboskin/symphyllia-radians-closer.jpg` (= `ref/candidates/loboskin/Lobophyllia_radians/v004.jpg`, original size 821x750) -> `models/coral/lobo0P_photo.png` | https://commons.wikimedia.org/wiki/File:Symphyllia_radians-closer.jpg | Chaloklum Diving | CC BY-SA 4.0 | crop (130,190)-(690,750); lighting flattened (divided by a blur of 1/28 of the crop, per channel); made seamless (quarter-width cross-fade), 512 px (`tools/coral_skin.py`); in the render its colour is replaced by the video's overall colour (only the photo's variation around its mean is kept, x2) |
| `ref/pics/loboskin/symphyllia-radians-malathy.jpg` (original 3242x2523; tried, NOT used: soft, deep black crevices in every crop) | https://commons.wikimedia.org/wiki/File:Symphyllia_radians,_isla_Malathy.jpg | Ryan McMinds | CC BY 2.0 | none kept |
| `ref/candidates/loboskin/*/v*.jpg` (candidates only, not used): Lobophyllia hemprichii, Reunion (Ryan McMinds, CC BY 2.0); Lobophyllia-hemprichii-4 (Chaloklum Diving, CC BY-SA 4.0); Coral (Lobophyllia hemprichii), Anilao ... DD 209 (Diego Delso, CC BY-SA 4.0); Symphyllia.jpg (Jenny Huang, CC BY 2.0); Brain Coral (Symphyllia sp.) 8477344593 and 8474039398 (Bernard Dupont, CC BY-SA 2.0); Symphyllia sp, GBReef, lobulos (Ryan McMinds / Joe Pollock, CC BY 2.0); Lobophyllia en acuario (PilarMeca, CC BY-SA 3.0); Coral (Lobophyllia corymbosa), mar Rojo ... DD 167 (Diego Delso, CC BY-SA 4.0) | pages listed in each folder's `list.json` | as listed | as listed | none |

## Green brain coral favia0 (CORALS-NEXT job 4, 2026-11-12, Sonnet; not in APPROVED)
| File | Source | Specimen | Licence | Changes |
|---|---|---|---|---|
| `ref/scans/favia/3063aada-150k.glb` -> `models/coral/favia0.glb` (+ `favia0_card*.png`) | https://3d.si.edu/object/3d/astraea-fissicella-favistella:3063aada-c389-4f9a-9ee7-455cd06079b9 (file USNM_73-150k-1024-low.glb), record nmnhinvertebratezoology_44873 | Astraea (Fissicella) favistella Dana 1846 = Goniastrea pectinata, USNM 73 (syntype), Fiji, U.S. Exploring Expedition. Smithsonian NMNH Invertebrate Zoology | CC0 (read on the record page 2026-11-12) | decimated to 4 k, cut at the base, normalised, own maps |
| `ref/scans/favia/thumb/*.glb` (candidates only, not used) | see `ref/scans/favia/catalogue.json` | Favia / Favites / Goniastrea / Echinopora / Montastraea etc. | not checked one by one | none |


## Full-size green Favia favia1R (owner 2026-11-12: "much larger ... realistic"; in APPROVED)
| File | Source | Subject | Licence | Changes |
|---|---|---|---|---|
| `ref/pics/faviaskin/Dipsastraea_favus/v007.jpg` -> `models/coral/favia1R_detail.png` | https://commons.wikimedia.org/wiki/File:Coral_(Favia_favus),_mar_Rojo,_Egipto,_2023-04-18,_DD_116.jpg | Dipsastraea (Favia) favus close-up, Red Sea, Diego Delso | CC BY-SA 4.0 | luminance only, lighting evened, quilted into a 1024 px seamless tile (`tools/quilt_tile.py`) |
| `ref/pics/faviaskin/Dipsastraea_favus/v006.jpg` (measurement only: corallites across a whole colony, cell contrast) | https://commons.wikimedia.org/wiki/File:Coral_(Favia_favus),_Ras_Katy,_Sharm_el-Sheij,_Egipto,_2022-03-26,_DD_84.jpg | D. favus whole colony, Diego Delso | CC BY-SA 4.0 | none |
| `ref/pics/faviaskin/Dipsastraea_favus/v010.jpg` (not used) | https://commons.wikimedia.org/wiki/File:Coral_(Favia_favus),_parque_nacional_Ras_Muhammad,_Egipto,_2022-03-27,_DD_12.jpg | D. favus, Diego Delso | CC BY-SA 4.0 | none |
| `models/coral/favia1R.glb` | the favia0 scan above (CC0) | same specimen, fleshed smooth | CC0 | living_flesh closing c 0.08, surface nets, 4 k tris, per-vertex bake |
| `ref/candidates/fan/Annella_mollis/v002.jpg` -> `ref/pics/fan/fan0_cut.png` -> `models/coral/fan0.png` (sea fan) | https://commons.wikimedia.org/wiki/File:Annella_mollis_Maldives.JPG | Annella mollis, Maldives, Ahmed Abdul Rahman | CC BY-SA 4.0 | turned 90 deg, cut by colour rule (`tools/fan_cut.py`), recoloured to the video's fan (`tools/fan_colour.py` + per-channel affine) |
| `ref/candidates/fan/Annella_mollis/v022.jpg`, `v024.jpg`, `v073.jpg` (not used) | Commons, Diego Delso (v022, v024); "Gorgone de Mayotte" (v073) | Annella mollis / gorgonian | CC BY-SA 4.0 | none |
| `ref/scans/acro/thumb/31d1de41.glb` -> `models/coral/acro0*` (staghorn) | https://3d.si.edu/object/3d/acropora-cervicornis:31d1de41-2c76-46bd-8484-afb32e969431 (file USNM_1171477-20k-thumb.glb) | Acropora cervicornis, USNM 1171477, NMNH Invertebrate Zoology, Smithsonian Institution (licence CC0 read on the page 2026-11-12) | CC0 | 20 k thumb as shipped, no decimation, maps baked |
| `ref/scans/hyac/thumb/3d911744.glb` -> `models/coral/hyac0*` (table coral, kind `tablec`) | https://3d.si.edu/object/3d/acropora-diomedeae:3d911744-fa6e-47b9-8afc-8641bd85ec49 (file Acropora_diomedeae-20k-thumb.glb) | Acropora diomedeae Vaughan 1906 (now A. nasuta), holotype USNM 68307, NMNH Invertebrate Zoology, Smithsonian Institution (licence CC0, read on its 3d.si.edu page 2026-11-16) | CC0 | path A thumb as shipped, --up 0.415,0.293,0.861 (plate normal by PCA, Blender axes) |
| `ref/candidates/tablec/v019.jpg` -> `ref/target/tablec.png` (colour target for hyac0) | https://commons.wikimedia.org/wiki/File:Acropora_hyacinthus,_Kelso_Reef.jpg | Acropora hyacinthus, Kelso Reef, Ryan McMinds | CC BY 2.0 | cut by colour rule (`tools/target_cut.py --rule red --open 2`), colour ramp/LUT solved from it only |
| `ref/candidates/tablec/v017.jpg`, `v023.jpg` (not used) | Commons, Acropora hyacinthus Maldives (MDC Seamarc Maldives, CC BY-SA 4.0); Acropora hyacinthus, Poruma 2 (Kerryn Johns, CC BY 4.0) | A. hyacinthus | CC BY-SA 4.0 / CC BY 4.0 | none |
| `ref/scans/gonia/7e4dcb32-150k.glb` -> `models/coral/gonia0*`, `gonia0R*` (maze brain, kind `maze`) | https://3d.si.edu/object/3d/goniastrea-favulus:7e4dcb32-b69c-4905-aca5-05c0bea7019d (file USNM_91274-150k-1024-low.glb) | Goniastrea favulus (Dana, 1846), USNM 91274, NMNH Invertebrate Zoology, Heron Island GBR, 1955 | CC0 (read on 3d.si.edu) | 150 k decimated, fleshed, re-baked (4 k tris) |
| `ref/pics/maze/samoa.jpg` (+ `samoa_patch.png`) -> `ref/target/maze.png`, `models/coral/gonia0R_detail.png` | https://commons.wikimedia.org/wiki/File:Goniastrea_favulus,_Samoa.jpg | Goniastrea favulus living, Samoa, NPS photo Larry Basch (id. Douglas Fenner) | Public domain | colour-rule cut, quilted into a seamless cell tile |
| `ref/candidates/maze/` sheet (Goniastrea_favulus: Normanby CC BY 3.0, Samoa PD, Rowley CC BY 2.5 dried skeleton: not used) | Commons category Goniastrea favulus | | | none |
| `ref/scans/fungia/f109bba4-150k.glb`, `thumb/f109bba4.glb` -> `models/coral/fung0*` (mushroom coral, kind `fungia`) | https://3d.si.edu/object/3d/fungia-papillosa:f109bba4-1915-4e77-bab7-ba14f482ce95 | Fungia papillosa Verrill 1866 (= Fungia fungites), holotype USNM 372, NMNH Invertebrate Zoology, Okinawa | CC0 (read on 3d.si.edu) | 20 k thumb as shipped (path A) |
| `ref/pics/fungia/koh_phangan.jpg` -> `ref/target/fungia.png` (colour target for fung0) | https://commons.wikimedia.org/wiki/File:Fungia_fungites,_Koh_Phangan_2.jpg | Fungia fungites, Koh Phangan, Chaloklum Diving | CC BY 3.0 | colour-rule cut + hull, colour ramp/LUT solved from it only |
| size source (read only, not stored) | https://en.wikipedia.org/wiki/Fungia | Fungia fungites: solitary, some up to 30 cm in diameter | CC BY-SA | SIZE of kind `fungia` |
| `ref/scans/finger/thumb/bb695999.glb` -> `models/coral/pori0*` (finger coral, kind `finger`) | https://3d.si.edu/object/3d/porites-compressa-angustisepta:bb695999-f3a8-408f-9c4a-33d708ff468c (file Porites_compressa_angustisepta-20k-thumb.glb) | Porites compressa angustisepta Vaughan 1907, holotype USNM 20929, NMNH Invertebrate Zoology, Molokai, Hawaii (licence CC0 read on its 3d.si.edu page 2026-11-17) | CC0 | path A thumb as shipped, --up 0,0,1 |
| `ref/candidates/finger/comp/v001.jpg` -> `ref/target/finger.png` (colour target of kind `finger`, cut by a colour rule, scratch cut script) | https://commons.wikimedia.org/wiki/File:Porites_compresa,_Haw%C3%A1i.jpg ("Porites compresa, Hawai.jpg", Porites compressa, Hawaii) | NOAA | Public domain | colour target only; solved ramp `models/grown/finger_ramp.png` |
| `ref/scans/bommie/b979a3f8-150k.glb` (+ thumb) -> `models/coral/bommie*` (the Reef Room's central bommie) | https://3d.si.edu/object/3d/porites-lobata-centralis:b979a3f8-64bf-4d83-ac76-e67d126a94be (file Porites_lobata_centralis-150k-1024-low.glb) | Porites lobata centralis Vaughan 1907, holotype USNM 20927, NMNH Invertebrate Zoology, Hawaii (licence CC0 read on its 3d.si.edu page 2026-11-17) | CC0 | scaled to bommie size, decimated, normal baked |
| `ref/pics/bommie/close.jpg` -> `models/coral/bommie1R_detail.png` (quilted surface tile) + `ref/target/bommie.png` (colour target) | https://commons.wikimedia.org/wiki/File:Porites_lobata_close.JPG | Narrissa Spies | CC BY-SA 4.0 | Porites lobata, Waiopae, Hawaii |
| `ref/pics/bommie/coral.jpg` (first colour try, not used) | https://commons.wikimedia.org/wiki/File:Porites_lobata_coral.JPG | Narrissa Spies | CC BY-SA 4.0 | Porites lobata colony, Waiopae tide pools |
| `ref/pics/bommie/maldives.jpg` (hummock pitch measurement: ~22 across the dome) | https://commons.wikimedia.org/wiki/File:Porites_lobata_Maldives.JPG | Julien Bidet for MDC Seamarc | CC BY-SA 4.0 | Porites lobata, Baa atoll |
| `ref/scans/under/thumb/c29a9ede.glb` -> `models/coral/conus0*` (textile cone shell, kind `cone`) | https://3d.si.edu/object/3d/conus-textile:c29a9ede-c224-46c9-8791-69ff36c23828 (file Conus_textile-20k-thumb.glb) | Conus textile, NMNH Invertebrate Zoology, Smithsonian Institution (licence CC0 verified on its 3d.si.edu page) | CC0 | 20 k thumb as shipped (path A), --up 0,0,-1 (aperture down), --base 0.03; 2 k / 3.5 k decimations tried and rejected (hairline cracks and torn lip at the aperture) |
| `ref/scans/under/thumb/aff2c3e5.glb` -> `models/coral/linck0*` (blue sea star Linckia laevigata, kind `star2`) | https://3d.si.edu/object/3d/linckia-laevigata:aff2c3e5-e909-4c18-87ce-8390bac19186 (file usnm_e15868-20k-thumb.glb) | Linckia laevigata (Linnaeus 1758), USNM E15868, NMNH Invertebrate Zoology, Smithsonian Institution; dried museum specimen, own colour NOT used (licence CC0, read on its 3d.si.edu page) | CC0 | path A thumb as shipped (20 k; decimation to 2.5 k and 4 k shattered it), --up 0,0,1 --base 0.02, colour solved from the video star only |
| `ref/frames/t16.jpg` box 155,645,300,705 -> `ref/target/star.png` (colour target of kind `star2`: the orange sea star on the sand, lower left) | reference video frame t16 | orange sea star | n/a (the owner's reference video) | colour-rule cut (`tools/target_cut.py --rule red`); ramp `models/grown/star_ramp.png`, LUT `models/grown/linck0_lut.png` |
| size/colour source (read only, not stored) | https://en.wikipedia.org/wiki/Linckia_laevigata ; https://museum.wa.gov.au/online-collections/names/Linckia-laevigata | L. laevigata up to 30 cm across; orange form exists (deep-water animals "may be completely orange" per WA Museum) | CC BY-SA / n/a | SIZE of kind `star2` |
| `ref/pics/liverock/Live_Rock_All_About_Fish_15.jpg` -> crop15.png -> `models/coral/bommie1R_detail.png` | https://commons.wikimedia.org/wiki/File:Live_Rock_All_About_Fish_15.jpg | Coughdrop12 | CC BY-SA 4.0 | cropped, luminance only, quilted into a seamless tile |
| `ref/scans/under/thumb/701a39f3.glb` -> `models/coral/tridac0*` (giant clam, kind `clam`; near tier = the 20 k thumb collapse-decimated to 4 k keeping its own maps, 20 k kept as `tridac0_20k.glb`) | https://3d.si.edu/object/3d/tridacna-squamosa:701a39f3-c97a-4951-9de4-1125229eb703 (file usnm_1444w-20m-20k-thumb.glb) | Tridacna squamosa Lamarck 1819 (single valve), USNM 1444W, NMNH Invertebrate Zoology, Smithsonian Institution (licence CC0 read on its 3d.si.edu page, step 2 done by caller) | CC0 | --up 0,0.64,0.77 (Blender axes), decimated to 4 k, maps kept |
| `ref/frames/t16.jpg` box 1030,580,1195,690 -> `ref/target/clam.png` (colour target of kind `clam`, cut by `target_cut.py --rule pale --hull --open 0`, then dark rock pixels removed) | `ref/reference.mp4` frame t16 | the owner's reference video | n/a | colour target only; solved ramp `models/grown/clam_ramp.png`, lut `models/grown/tridac0_lut.png` |
| `ref/candidates/cone/a1.jpg` -> `ref/target/cone.png` (colour target of kind `cone`, dorsal view cut by colour rule + hull) | https://commons.wikimedia.org/wiki/File:Conus_textile_a1.jpg ("Conus textile a1.jpg", Conus textile shell, MerlinCharon) | MerlinCharon | Public domain | colour target only; solved ramp `models/grown/cone_ramp.png`, LUT `conus0_lut.png`, `shade.sat` 1.31 |
| `ref/candidates/cone/c1925.jpg`, `zell.jpg` (not used) | Commons: Conus textile - 1925.jpg (Amada44, CC BY-SA 3.0); Cylinder textile textile 01.jpg (H. Zell, CC BY-SA 3.0) | Conus textile shells | CC BY-SA 3.0 | none |
| `ref/pics/sand/gravel_cc0.jpg` -> `models/sand_gravel_h.jpg`, `models/sand_gravel.jpg` | https://commons.wikimedia.org/wiki/File:Gray_Gravel_Rock_Texture_by_Photos_Public_Domain.jpg | Photos Public Domain | CC0 | luminance only, quilted seamless; colour from the reference video gravel by rank |
- Bommie crust (2026-11-17): Wikimedia Commons "File:Crustose Coralline Algae (48782789043).jpg" (Flickr upload), PUBLIC DOMAIN.
  Local: ref/pics/crust/cca1.jpg, crop cca1_crop.png -> models/coral/bommie1R_crust.png (quilted detail) + bommie1R_crust_ramp.png (colours by rank).

- ref/pics/maze2/redsea.jpg: Wikimedia Commons "Coral (Goniastrea pectinata), mar Rojo, Egipto, 2023-04-14, DD 54.jpg", Diego Delso, CC BY-SA 4.0. Colour source of the maze brain (gonia0R, BEAUTY.md round 2 C); crop ref/target/mazers.png.
| `ref/scans/helmet/thumb/8cd81303.glb` -> `models/coral/helmet0*` (bullmouth helmet Cypraecassis rufa, kind `helmet`, stand-in for the queen conch: no strombid scan exists on 3d-api.si.edu) | https://3d.si.edu/object/3d/cypraecassis-rufa:8cd81303-17b2-413e-8804-93810f80b5a8 (file 20k thumb) | Cypraecassis rufa Linnaeus 1758, USNM 1127926, NMNH Invertebrate Zoology, Smithsonian Institution, dry (licence CC0, read on its 3d.si.edu page 2026-11-17) | CC0 | path A thumb as shipped (19 997 tris), --up 0,0,1 --base 0.02 |
| `ref/frames/t16.jpg` box 295,485,455,605 -> `ref/target/helmet.png` (colour target of kind `helmet`: the conch on the sand, outline polygon traced by hand, rest masked to blue) | reference video frame t16 | the owner's reference video | n/a | colour target only; ramp `models/grown/helmet_ramp.png` |
| `ref/scans/cupc/thumb/a2de43d1.glb` -> `models/coral/turb0*` (ruffled cup / scroll coral, kind `cupc`; spec named `turb0` because `src/scan.js` NEAR_RE reserves `turb`) | https://3d.si.edu/object/3d/leptoseris-cucullata:a2de43d1-df04-4716-bef0-a1397fa1a71f (file USNM_83788-20k-thumb.glb) | Leptoseris cucullata (Ellis & Solander 1786), USNM 83788, NMNH Invertebrate Zoology, Smithsonian Institution (licence CC0, read on its 3d.si.edu page 2026-11-17) | CC0 | path A thumb as shipped, --up 0,1,0 (Blender axes; concave living side up), --base 0.02. No Turbinaria cup exists in the archive (109a033f is a branching bush, dc07b41e Gemmipora brassica a crumpled lump); searched also Pachyseris, Echinopora, Merulina, Pavona, Leptoseris, Montipora |
| `ref/frames/t16.jpg` box 58,372,245,465 -> `ref/target/cupc.png` (colour target of kind `cupc`, `target_cut.py --rule pale --open 1`, then the neighbouring brown dome masked out by hand) | `ref/reference.mp4` frame t16 | the owner's reference video | n/a | colour target only; ramp `models/grown/cupc_ramp.png`, LUT `models/grown/turb0_lut.png`, `shade.sat` 1.47 in `models/coral/turb.json` |

## Regal angelfish (Claude's pick 2026-11-17, TASTE rule 23: iNat i105, Indian Ocean form with yellow face and tail as in the video)
- Video target `ref/target/regal.png`: reference.mp4 t 18.25 s, crop (800,155)-(940,255), cut by background subtraction (per-pixel median of the clip, max channel diff > 22; the blue key ate the navy rear dorsal), flipped to face right, 4x.
- `ref/pics/regal.jpg`, `regal_cut.png`, `regal_src.png` (from `ref/candidates/regal_inat/i105.jpg`): iNaturalist photo 633821961, https://www.inaturalist.org/photos/633821961 (observation 347607372), (c) Chris Chucholl, CC BY. Background removed (rembg birefnet-general). No other changes.
- `ref/pics/regal_front_cut.png`, `regal_front_src.png` (from `ref/candidates/regal_inat/i87.jpg`): iNaturalist photo 577596592, https://www.inaturalist.org/photos/577596592 (observation 319647330), (c) Debra Baker, CC BY. Head-on from slightly above with both pectorals spread; background removed (birefnet), then cropped to rows 340-577 of the cut (face + pectorals only; the body behind curves away and was cut off).
- Top view: none usable among 144 iNat CC photos (Commons sheet `ref/candidates/regal_all/sheet.jpg` too; downloads there throttled).
- Other candidates: `ref/candidates/regal_inat/SOURCES.md`, scores `shots/regal-candidates.png`.
- Regal angelfish, Gemini try (2026-11-17, runbook step 2): a merged picture of the iNat photos above + the video target, rejected (IoU 88.1 vs 87.3 but dE 29.2 vs 27.7, fewer bars): `ref/pics/rejected/regal_merged.png`. Not used.
- Regal motion: reference video only (`motion/track-regal.json`); no Commons clip could be downloaded (429), none used.
- Motion clips (measured numbers only): `motion/clips/regal_6617.webm`, `regal_5631.webm` = 480p transcodes of "Pfauen-Kaiserfisch (Pygoplites diacanthus). Королевский ангел DSCF6617.webm" and "... DSCF5631.webm", Kora27, CC BY-SA 4.0, Wikimedia Commons.

## Clownfish (Claude's pick 2026-11-17, TASTE rule 23: iNat i33 side; Commons throttled (429), so iNaturalist only)
- Video target `ref/target/clown.png`: reference.mp4 t 21.0 s (frame crop x 264-341, y 467-532 of 1340x758), 4x. Cut by colour + temporal difference (frames t+-0.5/0.6 s, blurred max channel diff > 30) inside a grown orange/white/dark-edge region plus GrabCut seed; the per-clip median failed here because the reef scene drifts. Fish is seen at about 40 deg, head down-right, slightly toward the camera (the best large view in the clip; it is small, about 77 px long).
- `ref/pics/clown.jpg`, `clown_cut.png`, `clown_src.png` (from `ref/candidates/clown_inat/i33.jpg`): iNaturalist photo 265708494, https://www.inaturalist.org/photos/265708494 (observation 153814254), (c) Lyu yi-chi, CC BY. Lower of the two fish in the frame; background removed (rembg birefnet-general). No other changes.
- `ref/pics/clown_front_cut.png`, `clown_front_src.png` = `ref/candidates/clown_gemini/g1_cut.png` (birefnet): Gemini (gemini-3-pro-image, 2026-11-17), from `ref/pics/clown_cut.png` (iNat 265708494, Lyu yi-chi, CC BY) and iNat 282057313 (`ref/candidates/clown_inat2/i253.jpg`, desertnaturalist, CC BY; head-on from ~75 deg above). Asked for an exact head-on; still ~18 deg from above (measured: eye/mouth/band rows). Checked: no invented markings, band ring, fin edging as in i253; scale cross-checks: eye spacing 0.071 BL (i253: 0.068), pectoral 0.215 BL (side photo 0.22). Earlier head-on tries, rejected: i56 (iNat 334077135, ~45 deg three-quarter) and i253 alone (75 deg from above: face squeezed into ~85 rows, smeared): `ref/pics/rejected/clown_front_*`.
- `ref/pics/clown_top_cut.png`, `clown_top_src.png` = `ref/candidates/clown_gemini/g2.png`, colour-keyed off its plain grey background (birefnet ran out of memory): Gemini (gemini-3-pro-image, 2026-11-17), from the side photo and the Gemini head-on. Used for SHAPES only (width profile, normalised; pectoral outline, skin, opening 70 deg): its scale disagrees with the real photos by ~1.45x (width 0.298 vs 0.210, pectoral 0.334 vs 0.22), so sizes/positions come from the side and head-on photos. No real top view found: i63 (iNat 525976134) was a 3/4 view from behind, i320 cut swallowed tentacles, i206 bent 3/4 (`ref/pics/rejected/clown_top_*_i63.png`).
- Other candidates (not used): `ref/candidates/clown_inat/SOURCES.md`; Commons sheet `ref/candidates/clown_all/sheet.jpg` (nothing downloaded, 429); scores `shots/clown-candidates.png`.
- Motion clips (clown motion sheet `motion/clown.md`, 2026-11-17), 480p transcodes, numbers measured from frames only: `motion/clips/clown_cattolica.webm` = "Aquarium of Cattolica - Clownfishes.webm", Horcrux92, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Aquarium_of_Cattolica_-_Clownfishes.webm (measured: pectoral beat, tail, turn, bend); `clown_wuppertal01.webm`, `clown_wuppertal02.webm` = "Wuppertal - Zoo - Amphiprion ocellaris 01 (0) ies.webm" / "... 02 (0) ies.webm", Frank Vincentz, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Wuppertal_-_Zoo_-_Amphiprion_ocellaris_01_(0)_ies.webm and ..._02_(0)_ies.webm (black-morph fish ~80 px; looked at, not measured from). Fin-opacity check images `shots/finop/clown-*.png`.
- `motion/clips/clown_cattolica_1080.webm`: the same Commons file (Aquarium of Cattolica - Clownfishes.webm, Horcrux92, CC BY-SA 4.0), 1080p transcode, 2026-11-17, for the pelvic-fin check.
- Clown motion re-research 2026-11-17: `motion/clips/clown_wuppertal01_1080.webm`, `clown_wuppertal02_1080.webm` = 1080p transcodes of the same Commons files as the 480p ones above ("Wuppertal - Zoo - Amphiprion ocellaris 01/02 (0) ies.webm", Frank Vincentz, CC BY-SA 3.0); frames only, used to look for the pelvic fins (black morph: not visible). `clown_cattolica_1080.webm` (Horcrux92, CC BY-SA 4.0) also used for pectoral phase, tail and turn tiles (`shots/bob/clown-*`).
- Angelfish motion redo (2026-11-17), 480p transcodes, numbers measured from frames only, all CC BY-SA 4.0: `motion/clips/regal_4407.webm` =
  "Королевский ангел (Pygoplites diacanthus). Korallen im Roten Meer, Ägypten. DSCF4407.webm" (Kora27); `regal_0803.webm` = "Cephalopholis argus - ... (Pygoplites diacanthus) DSCF0803.webm" (Kora27);
  `french_macul_4762.webm`, `french_macul_4737.webm`, `french_macul_5639.webm` = "Sichel-Kaiserfisch (Pomacanthus maculosus) im Roten Meer, Ägypten DSCF4762/4737/5639.webm" (Kora27);
  `french_annularis.webm` = "Pomacanthidae - Pomacanthus annularis.webm" (Hectonichus). URLs in `tools/clipget.py`. Only 4762 and 4407 were measured.

## Powder blue tang (Acanthurus leucosternon; Claude's pick 2026-11-18, TASTE rule 23; the species never appears in reference.mp4, so there is no video target)
- `ref/pics/powderblue.jpg`, `powderblue_cut.png`, `powderblue_src.png` (from `ref/candidates/powderblue_all/v013.jpg`): File:Acanthurus leucosternon - 5322.jpg, Amada44, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Acanthurus_leucosternon_-_5322.jpg . Background removed (rembg birefnet-general), cropped. No other changes.
- `ref/pics/powderblue_front_cut.png`, `powderblue_front_src.png` (from `ref/candidates/powderblue_all/v012.jpg`): File:Acanthurus leucosternon - 5321.jpg, Amada44, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Acanthurus_leucosternon_-_5321.jpg (same fish and session as the side photo; head-on, turned about 20 deg, both pectorals spread). Background removed (birefnet).
- `ref/pics/powderblue_top_cut.png`, `powderblue_top_src.png` = `ref/candidates/powderblue_gemini/g_top.png`, colour-keyed off its plain grey background: Gemini (gemini-3-pro-image, 2026-11-18, ONE try), from the two Amada44 photos above. No real top view exists (150 iNat + 159 Commons files checked). Used for SHAPES only (body width 0.21 BL, pectoral opening 77 deg); cross-checked: its pectoral length 0.275 BL vs 0.32 BL on the real photos. No invented markings (yellow dorsal strip, tail bands as in the photos).
- Other candidates (not used): `ref/candidates/powderblue_all/` (v002 Ruben Undheim CC BY-SA 2.0; v026, v084, v085, v081, v124) and `ref/candidates/powderblue_inat/` (SOURCES in inat.json).
- Motion clips (`motion/powderblue.md`), 480p transcodes, numbers measured from frames only, all Wikimedia Commons: `motion/clips/powderblue_sohal5338.webm` = "Acanthurus sohal, Arabischer Doktorfisch. DSCF5338.webm" (Kora27, CC BY-SA 4.0); `powderblue_coeruleus.webm` = "Atlantic blue tang (Acanthurus coeruleus).webm" (fenderstyler, CC BY 3.0, checked 2026-11-18); `powderblue_sohal1254.webm`, `powderblue_sohal3669.webm`, `powderblue_acanth9241.webm` = Kora27 A. sohal / Acanthuridae clips (downloaded, looked at, not measured). URLs in `tools/clipget.py powderblue`. 9241 = Kora27, CC BY-SA 4.0 (checked). Only frame numbers were taken, no pixels shipped.

## Colour forms (BEAUTY.md round 8 move 1, 2026-11-17): colour rows only (coral_ramp.py), no pixels shipped
- ref/pics/morph/Pocillopora_damicornis/v009.jpg: File:Pocillopora damicornis Landaagiraavaru.JPG, Ahmed Abdul Rahman, CC BY-SA 4.0
- ref/pics/morph/Pocillopora_damicornis/v014.jpg: File:Pocillopora damicornis, Samoa Americana 4.jpg, NPS / Bryan Harry, public domain
- ref/pics/morph/Pocillopora_damicornis/v015.jpg: File:Pocillopora damicornis, Samoa Americana.jpg, NPS / Eva DiDonato, public domain
- ref/pics/morph/Pocillopora_damicornis/v000.jpg: File:A Macro Pocillopora damicornis.jpg, Siharaditia, CC BY-SA 4.0 (2026-12-02: white bush LIVING SKIN tile, crop 1010,420,1470,880 -> models/coral/bush0_photo.png, bush1_photo.png; brightness detail only)
- ref/pics/morph/Pocillopora_damicornis/v010.jpg: File:Pocillopora damicornis polyps.jpg, Narrissa Spies, CC BY-SA 4.0 (downloaded 2026-12-02, polyps extended macro, not used)
- models/bak-wbush-thumb/: the 20 k thumbs, mids and cards of bush0 / bush1 before v174 (kept, not loaded)
- ref/pics/morph/Acropora_muricata/v016.jpg: File:Acropora muricata 225507108.jpg, River Ahlquist, CC BY 4.0
- ref/pics/morph/Acropora_muricata/v024.jpg: File:Acropora muricata 6731575.jpg, Ryan McMinds, CC BY 4.0
- ref/pics/morph/Acropora_muricata/v031.jpg: File:Acropora muricata, Port Launay, Seychelles.jpg, Josuevg, CC BY-SA 3.0

## Extra outcrops (BEAUTY.md round 11, 2026-11-18)
- bommie2R: Porites mayeri, Smithsonian NMNH 3D, 3d_package f4d730a9-f779-4f89-a82c-970458773600 (CC0), ref/scans/bommie/thumb/f4d730a9.glb
- bommie3R: Porites brighami, Smithsonian NMNH 3D, 3d_package 51ab31b4-c42b-49b2-a90c-f14e05e1136f (CC0), ref/scans/bommie/thumb/51ab31b4.glb
- ref/pics/morph/Pocillopora_verrucosa/v021.jpg: File:Coral (Pocillopora verrucosa), parque nacional Ras Muhammad, Egipto, 2022-03-30, DD 29.jpg, Diego Delso, CC BY-SA 4.0 (round 18: tried, read neon pink after the grade; not used)
- ref/pics/morph/Pocillopora_verrucosa/v008.jpg: File:Coral (Pocillopora verrucosa), Mauricio, 2025-09-23, DD 05.jpg, Diego Delso, CC BY-SA 4.0 (round 18: USED, pale orchid-pink form; v021 tried first, read neon pink after the grade)

## Regal blue tang (bluetang, Paracanthurus hepatus, 2026-11-18)
- ref/pics/bluetang.jpg (+_cut, _src): iNaturalist photo 617070868, (c) Nicola Crockford, CC BY, https://www.inaturalist.org/photos/617070868 (observation 339235222); cut out with rembg; the skin of the model (royal-blue form, chosen over the cyan Commons Palettkirurg.jpg by Esquilo, CC BY-SA 3.0, kept in ref/pics/rejected/bluetang_v095*)
- ref/target/bluetang.png: cut from ref/reference.mp4 at 18.83 s (the video's own fish, colour-keyed + convex hull; shape/colour target only, not shipped)
- ref/pics/bluetang_front_cut.png, bluetang_top_cut.png: ONE Gemini try each (tools/gemini_pic.py, prompts in the session scratch), made from Esquilo's v095 cut-out and iNat i25 (below); no real head-on or top photo exists among 149 Commons files / 101 iNat CC photos. Pectoral fin colour (yellow tips) in both is Gemini's: NOT a real marking, see motion/bluetang.md
- ref/candidates/bluetang_inat/i25.jpg: the side photo above; also an input (with Esquilo's v095 cut-out) to the two Gemini prompts
- scored but not used (ref/candidates/bluetang_all, bluetang_inat): Commons v061 Emőke Dénes CC BY-SA 4.0 (Hal - Paracanthurus hepatus - 1.jpg), v147 Przemek Pietrak CC BY-SA 3.0, v002 Allie_Caulfield CC BY 2.0; iNat 63 desertnaturalist CC BY, 24 and 26 Nicola Crockford CC BY
- Clip motion/clips/bluetang_nesnad.webm: File:Paracanthurus - August 14 2021.webm, Nesnad, CC BY 4.0 (pectoral beat, tail and body in a swim, 5.4-8.2 s; only measurements taken). Clip bluetang_ifremer.webm: File:First records of the species Paracanthurus hepatus at the Chesterfield-Bellona reef complex ... (Ifremer 00675-78698).webm, Ifremer / Coral Sea Marine Park, CC BY 4.0 (fish too small to use). URLs in `tools/clipget.py bluetang`.

## Longnose butterflyfish (longnose, Forcipiger flavissimus, 2026-11-18; the species is NOT in reference.mp4, so there is no video target)
- `ref/pics/longnose.jpg`, `longnose_cut.png`, `longnose_src.png` (from `ref/candidates/longnose_all/v017.jpg`): File:Longnose butterflyfish (Forcipiger flavissimus) (28655664027).jpg, Rickard Zerpe, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Longnose_butterflyfish_(Forcipiger_flavissimus)_(28655664027).jpg; cut out with rembg (birefnet). Chosen over the first pick (Diego Delso DD 102, CC BY-SA 4.0, moved to `ref/pics/rejected/v025_*`) because DD 102 has a strong underwater cyan cast (white throat 69/129/153 RGB, tail blue) that rendered cyan; Zerpe's is neutral (white throat and clear white tail).
- `ref/pics/longnose_front_cut.png`, `longnose_front_src.png` = `ref/candidates/longnose_gemini/g_front.png` (birefnet cut): Gemini (gemini-3-pro-image, 2026-11-18, ONE try), from Delso DD 102 (above) and two oblique front views, iNaturalist photo 450706023 (c) Georgina Jones CC BY-SA and photo 356034240 (c) Ditch Townsend CC BY-SA (`ref/candidates/longnose_inat/i83.jpg`, `i64.jpg`). No real head-on exists (Commons 35 files, iNaturalist 120 checked). Shapes only.
- `ref/pics/longnose_top_cut.png`, `longnose_top_src.png` = `ref/candidates/longnose_gemini/g_top.png` (birefnet cut): Gemini, ONE try, from Delso DD 102. No real top view exists. Shapes only (width, pectoral).
- Other candidates (not used): `ref/candidates/longnose_all/` (Commons v003, v012-v034, e.g. Delso DD 103/193/195, CC BY-SA 4.0; list.json has authors); iNaturalist 3 (Peter Southwood CC BY-SA), 4 (Lexi Amico CC BY), 118 (Debra Baker CC BY), 88 (CC0), 38 (Alberto Alcala CC BY) in `ref/candidates/longnose_inat/`.
- Motion clips (`motion/longnose.md`), 480p transcodes, numbers measured from frames only: `motion/clips/longnose_semilarvatus2191.webm` = "Рыба-бабочка маскированная. Bluecheek butterflyfish (Chaetodon semilarvatus) DSCF2191.webm" (Kora27, CC BY-SA 4.0); `longnose_fasciatus5597.webm` = "Рыба-бабочка. Diagonal butterflyfish, Chaetodon fasciatus im Roten Meer, Ägypten. DSCF5597.webm" (Kora27, CC BY-SA 4.0); `longnose_ifremer78691.webm` = "First record of the species Forcipiger longirostris at the Chesterfield-Bellona reef complex in the Coral Sea Marine Park (Ifremer 00675-78691).webm" (Ifremer / Coral Sea Marine Park, CC BY 4.0; fish too small to use). URLs in `tools/clipget.py longnose`.

## Yellow tang (Zebrasoma flavescens), 2026-11-18
- `ref/target/yellowtang.png`: cut from `ref/reference.mp4` frame at 0.03 s (the CG yellow tang at the left), 4x, flipped to face right (colour key b > r + 10, largest blob).
- `ref/pics/yellowtang.jpg`, `yellowtang_cut.png`, `yellowtang_src.png` (from `ref/candidates/yellowtang_all/v019.jpg`, resized to 1000 px): File:Yellow Tang (4505761403).jpg, Tony Hisgett from Birmingham, UK, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Yellow_Tang_(4505761403).jpg. Cut out with birefnet. Picked for the colour form (tail hue 51 vs reference 50) and tall spread dorsal/anal fins (IoU 75 % vs the CG target).
- `ref/pics/yellowtang_front_cut.png`, `yellowtang_front_src.png` = `ref/candidates/yellowtang_gemini/g_front.png` (colour-keyed off the plain grey, edge eroded 6 px; uneroded copy `g_front_cut_uneroded.png`): Gemini (gemini-3-pro-image, 2026-11-18, ONE try), from the Hisgett photo above, Amada44 "Zebrasoma flavescens 005.jpg" (CC BY 3.0, `v041`) and harum.koh "Japan fish, Yellow tang (15723549796).jpg" (CC BY-SA 2.0, `v009`). No true head-on exists among 68 Commons files and 120 iNaturalist CC photos. Shapes only.
- `ref/pics/yellowtang_top_cut.png`, `yellowtang_top_src.png` = `ref/candidates/yellowtang_gemini/g_top.png` (colour-keyed, eroded 3 px): Gemini, ONE try, same inputs. No real top view exists. Shapes only (width 0.19 BL at tilt 4 deg: an ESTIMATE; pectoral outline). Its translucent pectoral is grey-tinged by the grey background (visible fault).
- `ref/candidates/yellowtang_all/` (Commons list, SOURCES.md, cut-outs) and `ref/candidates/yellowtang_inat/` (iNat 9, 21, 28, 50, 64, 72, 113 looked at, not used): other candidates, not used.
- Motion clip `motion/clips/yellowtang_ushaka.webm`: File:Zebrasoma flavescens - uShaka Sea World.webm, Amada44, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Zebrasoma_flavescens_-_uShaka_Sea_World.webm (480p transcode; numbers measured from frames only).

## Elkhorn tones (2026-11-18; colour measured only, no pixels used in the tank; tools/elk_tones.py)
Per-colony tints for the elkhorn are the median coral colour of these iNaturalist photos (Acropora palmata):
- i3: (c) Turner Brockman, CC BY-SA, https://www.inaturalist.org/photos/612947348
- i6: (c) Tom Heijnen, CC BY, https://www.inaturalist.org/photos/60924138
- i14: (c) Pauline Walsh Jacobson, CC BY, https://www.inaturalist.org/photos/260125199
- i21: (c) Pauline Walsh Jacobson, CC BY, https://www.inaturalist.org/photos/260125241
- i59: (c) Tom Kennedy, CC BY, https://www.inaturalist.org/photos/686189516
- ref/pics/encrust/c5.jpg (models/coral/encrust_detail.png, encrust_ramp.png): "Porites astreoides (mustard hill coral) (San Salvador Island, Bahamas) 6", James St. John, CC BY 2.0, Wikimedia Commons.
- ref/pics/encrust/c1.jpg, c2.jpg (tried, not used): "Montipora aequituberculata, coralitos y margen" (1, 2), Ryan McMinds / Joe Pollock, CC BY 2.0. c4.jpg (tried, not used): "Montipora macro photo", Inktomi, CC BY-SA 4.0.

## Regal blue tang behaviour research (2026-11-19)
No pictures or clips added. Text/number sources read only (facts cited, nothing copied): FishBase Paracanthurus hepatus summary https://www.fishbase.se/summary/6017 ; Reefkeeping.com, H. Schultz 2003 https://reefkeeping.com/issues/2003-03/hcs3/index.php ; Fulton, Bellwood & Wainwright 2005, Proc. R. Soc. B 272:827-832 (Table 1). Existing clip motion/clips/bluetang_nesnad.webm (Nesnad, CC BY 4.0, listed above) re-read for the pectoral beat rate; used only for measurement.

## Regal top view (2026-11-19, research batch)
- `ref/pics/regal_top_cut.png`, `regal_top_src.png` (mirrored so the head faces right; from `ref/candidates/regal_top_inat/i87.jpg`, iNaturalist large size, cut with birefnet, `ref/candidates/regal_top_cut/i87_*`): iNaturalist photo 349632455, (c) portioid, CC BY, https://www.inaturalist.org/photos/349632455 (observation https://www.inaturalist.org/observations/198376296). Seen from above and slightly to the side; body fairly straight, whole fish in frame (check image shows nothing chopped).
- `ref/candidates/regal_top_cut/i86_*` (not used): iNaturalist photo 349632457, (c) portioid, CC BY, https://www.inaturalist.org/photos/349632457. `i46_*` (cut, not used): iNaturalist photo 413766270, CC0, https://www.inaturalist.org/photos/413766270.
- Other iNat candidates downloaded to `ref/candidates/regal_top_inat/` (not used): 39 (CC0, 147297567), 29 (CC0, 605074078), 51 (CC BY desertnaturalist, 332742593), 59 (CC BY portioid, 283955491), 88 (CC BY Jono, 488178266), 105 (CC BY Debra Baker, 577596592), 8 (CC0, 420766263), 10 (CC BY Christian Berg, 188823223), 82 (CC BY Michael Berardozzi, 482843345).

## Yellow tang grazing research (2026-11-19, batch)
- `shots/yellowtang-research-sheet.png`, `shots/yellowtang-research-7-13s.png`: frame contact sheets of the already-logged `motion/clips/yellowtang_ushaka.webm` (Amada44, CC BY-SA 3.0, Commons "Zebrasoma flavescens - uShaka Sea World.webm"); used only to measure head-down angle and stop lengths. No new media downloaded. Papers were read as text for numbers only (cited in motion/yellowtang.md).

## X-rays (2026-11-19, bend position)
- ref/xray/bluetang_RAD122820-001.jpg: Paracanthurus hepatus radiograph RAD122820-001, Smithsonian NMNH Division of Fishes, CC0 (Smithsonian Open Access, https://ids.si.edu/ids/deliveryService/id/ark:/65665/m3a32c3f0ccca84b8ba8a229148fff833e). Used to measure where the backbone starts, where the ribs/body cavity end and where the tail stalk starts. Not shown in the reef.
- ref/xray/bluetang_USNM183288.jpg: Paracanthurus hepatus USNM 183288 radiograph, Smithsonian NMNH Division of Fishes, CC0 (https://ids.si.edu/ids/deliveryService/id/ark:/65665/m391a7170778574ed38e5aea05d9946362). Second specimen, same use.
- ref/xray/pomacanthus_zonipectus_USNM5922.jpg (+ _b): Pomacanthodes (Pomacanthus) zonipectus holotype USNM 5922 radiographs, Smithsonian NMNH Fishes, CC0 (ids.si.edu ark:/65665/m3591e15eed6154ef3aa9df6fd3bc5f2fc, m3cbef4f55284c450ab6033db5e236a09e). Skull end / eye positions for the angelfish.
- ref/xray/forcipiger_flavissimus.jpg: Forcipiger flavissimus radiograph, Smithsonian NMNH Fishes, CC0 (ark:/65665/m3be7f46ba39874e56825c2c5edf2f608d). Longnose skull end.
- ref/xray/acanthurus_coeruleus_RAD122770-001.jpg: Acanthurus coeruleus radiograph RAD122770-001, Smithsonian NMNH Fishes, CC0 (ark:/65665/m385cdc9884fa24c57a9fed20120d34c3b). Acanthuridae skull end / eye.
- ref/xray/abudefduf_bleekeri_USNM93531.jpg: Abudefduf bleekeri USNM 93531 radiograph, Smithsonian NMNH Fishes, CC0 (ark:/65665/m397d7086a775c41e99ecb58df2c37120d). Damselfish skull end / body cavity for the clownfish.
- ref/pics/humbug.jpg, humbug_src.png, humbug_cut.png (side): "Humbug dascyllus (Dascyllus aruanus) (48652156722).jpg", Rickard Zerpe, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Humbug_dascyllus_(Dascyllus_aruanus)_(48652156722).jpg . Cut out with tools/cutout.py (birefnet), levelled and traced by tools/trace.py; no Gemini.
- ref/pics/humbug_front_cut.png, humbug_front_src.png (head-on): iNaturalist photo 494547755, (c) Ro Hill, CC BY, https://www.inaturalist.org/photos/494547755 (observation 275188638). Cut out with tools/cutout.py; the strip left of the fish (another fish's tail) set transparent. Used for body width and face colours; its pectoral stand-in is replaced by the fin cut from the side photo.
- ref/candidates/humbug_all, humbug_inat: other candidates looked at, not used (Commons list in SOURCES.md there; iNaturalist i5, i6 CC BY James-LaFontaine, i24 CC BY Debra Baker, i82 CC0, i8 CC0).
- motion/clips/abudefduf_1331.webm, abudefduf_6366.webm: Abudefduf vaigiensis (damselfish, family proxy; no Dascyllus clip exists on Commons), Kora27, CC BY-SA 4.0, Commons files "Abudefduf vaigiensis - Indo-pacific sergeant DSCF1331.webm" and "Der Indopazifische Sergeant ... DSCF6366.webm" (480p transcodes). Looked at only (small fish, hand-held); no number taken from them.
- ref/target/humbug.png: cut from ref/reference.mp4 at 18 s (mirrored to face right); colour/size target only.

## copperband (Chelmon rostratus), 2026-11-20
- ref/pics/copperband.jpg / _cut.png / _src.png: Commons "File:Chelmon rostratus Luc Viatour.jpg", https://commons.wikimedia.org/wiki/File:Chelmon_rostratus_Luc_Viatour.jpg, Luc Viatour, CC BY-SA 3.0; cut out with birefnet (tools/cutout.py), side skin of models/copperband.png. Other candidates only looked at: ref/candidates/copperband_all/SOURCES.md (CC BY-SA / CC0 / PD, not used).
- ref/pics/copperband_top_cut.png / _top_src.png: iNaturalist photo 751997288 (obs 409037786), (c) Rob Foster, CC BY, https://www.inaturalist.org/photos/751997288 ; cut out with birefnet; used as the top view (width + pectoral outline).

## clowntrigger (Balistoides conspicillum), 2026-11-20
- ref/pics/clowntrigger.jpg (side): File:Baliste clown (Balistoides conspicillum) (Ifremer 00763-87459).jpg, https://commons.wikimedia.org/wiki/File:Baliste_clown_(Balistoides_conspicillum)_(Ifremer_00763-87459).jpg, Jerome Huet (IFREMER), CC BY 4.0; cut out with birefnet (cutout.py), levelled and traced (trace.py).
- ref/pics/clowntrigger_front_src.png / _front_cut.png (head-on): File:Balistoides conspicillum 441886689.jpg, https://commons.wikimedia.org/wiki/File:Balistoides_conspicillum_441886689.jpg, Georgina Jones, CC BY-SA 4.0; cut out with birefnet.
- Looked at, not used: other candidates in ref/candidates/clowntrigger_all (see SOURCES.md; CC0 Jean-Paul Boerekamps, CC BY-SA Georgina Jones / Ditch Townsend / Cangadoba / BEDO, CC BY 2.0 Rickard Zerpe); File:XRF-Balistoides conspicillum.png (Xavier Romero-Frias, CC BY-SA 3.0; an illustration, not an X-ray).
- motion/clips/trigger_picasso_8082.webm, trigger_picasso_6147.webm: Commons Picasso Drueckerfisch (Rhinecanthus aculeatus) DSCF8082 / DSCF6147.webm, 480p transcodes (https://commons.wikimedia.org/wiki/File:Picasso_Dr%C3%BCckerfisch_(Rhinecanthus_aculeatus)_DSCF8082.webm and DSCF6147; licence per the file page, to confirm); looked at, no number taken.
- ref/pics/lionfish.jpg / _cut.png / _src.png (side): File:Red sea-reef 3408.jpg, https://commons.wikimedia.org/wiki/File:Red_sea-reef_3408.jpg, Hannes Grobe/AWI, CC BY 3.0; cut out with rembg birefnet, rim refilled by trace.py.
- ref/pics/lionfish_front_src.png / _front_cut.png (head-on): File:Pterois volitans Manado-e 2.png, https://commons.wikimedia.org/wiki/File:Pterois_volitans_Manado-e_2.png, Jens Petersen, CC BY 2.0; cut out with rembg.
- ref/pics/lionfish_top_src.png / _top_cut.png (from above): File:Pterois volitans 468799631.jpg, https://commons.wikimedia.org/wiki/File:Pterois_volitans_468799631.jpg, Jean-Paul Boerekamps, CC0; cut out with rembg.
- Looked at, not used: other candidates in ref/candidates/lionfish_all (SOURCES.md; CC BY-SA/CC BY Commons files by Michael Gaebler, Stefan Dreesen, Bernard Dupont, Luc Viatour, Laslovarga and others). ref/target/lionfish.png = cut of the reference video frame t=12.0 s (colour/outline target only).
- ref/pics/gramma.jpg, gramma_src.png, gramma_cut.png (side): "Gramma loreto, Adult (Royal Gramma).jpg", Smithsonian Institution (Commons "No restrictions" / public domain), https://commons.wikimedia.org/wiki/File:Gramma_loreto,_Adult_(Royal_Gramma).jpg . Cut out with tools/cutout.py, traced with tools/trace.py; no Gemini.
- ref/pics/gramma_top_cut.png, gramma_top_src.png (from above): iNaturalist photo 728219528, (c) Rachel Crane, CC BY, https://www.inaturalist.org/photos/728219528 . Cut out with tools/cutout.py; body width and the spread pectoral outline.
- ref/candidates/gramma_all, gramma_inat: other candidates looked at, not used (SOURCES.md in each; Commons v006 Williams et al. CC BY 2.5 etc.; iNat i56/i57 nbasargin CC BY, i60/i61/i1 Pauline Walsh Jacobson CC BY).
- ref/target/gramma.png: cut from ref/reference.mp4 at 0 s (mirrored to face right); colour/size target only.
- ref/pics/gramma_front_gemini.png (+ ref/candidates/gramma_gem/, ref/pics/gramma_front_cut.png / _src.png): head-on picture made by ONE Gemini try (tools/gemini_pic.py, prompt in motion/gramma_front_prompt.txt) from the side photo (Smithsonian, public domain), the iNaturalist top photo 728219528 (Rachel Crane, CC BY) and the iNaturalist face photo 525223452 (Pauline Walsh Jacobson, CC BY, https://www.inaturalist.org/photos/525223452). Looked at: no invented markings (orange eye line and cheek patch as in the photos). Cut out with tools/cutout.py; tail side (right of column 292) set transparent.
- ref/pics/bluedamsel.jpg, bluedamsel_src.png, bluedamsel_cut.png (side): iNaturalist photo 39849593, (c) desertnaturalist, CC BY, https://www.inaturalist.org/photos/39849593 (obs 25708899). Cut out with tools/cutout.py, rim refilled by trace.py.
- ref/pics/bluedamsel_front_gemini.png (+ _front_cut.png / _front_src.png) and bluedamsel_top_gemini.png (+ _top_cut.png / _top_src.png): head-on and top pictures made by ONE Gemini try each (tools/gemini_pic.py; prompts motion/bluedamsel_front_prompt.txt, motion/bluedamsel_top_prompt.txt) from the side photo (+ iNaturalist 251404304, (c) amfstocker, CC BY, as a second angle for the head-on; the head-on for the top). No invented marking seen; cut out with tools/cutout.py.
- ref/candidates/bluedamsel_all (SOURCES not written; Commons v001 CC0 Vassil, v003/v007 CC BY 2.0 Brian Gratwicke, v008/v009 CC BY-SA 3.0 PilarMeca, v010 CC BY-SA 3.0 Bjoertvedt, v013/v014 public domain Glmory, v015 CC BY-SA 2.0 keiyac) and ref/candidates/bluedamsel_inat (i0 CC BY James-LaFontaine, i17 CC BY-SA Ewout Knoester, i41 used, i76 CC BY amfstocker, i70 CC BY Piotr Lukasik, i21 CC BY Jan Ebr & Ivana Ebrova, i20 CC BY libby hepburn): looked at, not used.
- ref/target/bluedamsel.png: cut from ref/reference.mp4 at 16.5 s (blue keyed); colour/size target only.
- ROUND 2: ref/pics/bluedamsel.jpg / _src.png / _cut.png (side) replaced by iNaturalist photo 625753775, (c) PampaSorro, CC BY, https://www.inaturalist.org/photos/625753775 (obs 343512617), cutout.py; the earlier iNaturalist 39849593 (desertnaturalist, CC BY) side photo is in ref/pics/rejected/ (teal, wrong colour form). The Gemini head-on/top pictures were made from that teal photo.
- LIONFISH REBUILD (2026-11-20): ref/pics/lionfish_body_gemini.png (side, pectoral fans left out) and ref/pics/lionfish_fan_gemini.png (one fan, flat-on): ONE Gemini try each (tools/gemini_pic.py, prompts motion/lionfish_body_prompt.txt / lionfish_fan_prompt.txt), made from the real side photos v239 (Hannes Grobe/AWI, CC BY 3.0), v227, v217 (ref/candidates/lionfish_all/SOURCES.md), the head-on v198 (Jens Petersen, CC BY 2.0) and the video target. No invented markings seen. Cut out with tools/cutout.py (ref/candidates/lionfish_gem/); now ref/pics/lionfish_cut.png and lionfish_fan_cut.png. Old real-photo side files kept in ref/pics/lionfish_real/. Gemini top view tried once and REJECTED (ref/pics/rejected/lionfish_top_gemini.png).
- motion/clips/lionfish_gijon.webm: "Red lionfish (Pterois volitans) - Gijon Aquarium - 2015-02-07.webm", Vassia Atanassova (Spiritia), CC BY 3.0, Wikimedia Commons, 480p transcode; motion/clips/lionfish_2742.webm: "Rotfeuerfisch (Pterois volitans) im Roten Meer, Ägypten. DSCF2742.webm", Wikimedia Commons (licence as on its page), 480p transcode. Motion numbers only.
- motion/clips/lion_1353.webm, lion_5120.webm, lion_1398.webm, lion_0147.webm (Commons "Rotfeuerfisch ... Pterois volitans" DSCF1353 / 5120 / 1398 / 0147, CC BY-SA 4.0, 1080p transcodes) and lion_aug29.webm ("Pterois volitans - redlion fish - aug 29 2016", CC BY-SA 4.0, 720p): motion numbers only (motion/lionfish.md FLOW).
- ref/scans/props/thumb/*.glb (2026-11-20, samples only, NOT used yet, licence pages not yet checked): Smithsonian 3D packages e4f2f155 Venus comb murex, 8a8906bc Chicoreus saulii, 78dbfa2e Chicoreus cervicornis, 034b522e Culcita novaeguineae, 50a5728c Acanthaster brevispinus (3d-api.si.edu, tools/scan_find.py + scan_fetch.py). Sheet: shots/props-samples.jpg.
- ref/pics/lobo3d_gemini.png / lobo3d_cut.png and models/raw/lobo3d.glb (2026-11-20 test, not in the tank): Gemini picture made from ref/pics/loboskin/symphyllia-radians-closer.jpg (see its entry) + the video target; 3D by the Hunyuan3D-2.1 Space (Tencent Hunyuan 3D 2.1 Community licence, see HANDOFF.md).
- models/raw/lobo_painted.glb (2026-11-20 test, not in the tank): lobo0R mesh (Smithsonian scan, see lobo0) textured by the Upsampler/hunyuan3d-paint Space (Hunyuan3D-Paint, Tencent Hunyuan 3D community licence) from ref/pics/lobo3d_cut.png.
- ref/pics/conch/margarita.jpg: File:Lobatus gigas from Isla Margarita.jpg (Wikimedia Commons, CC0), 1280 px thumb; shape reference (4 views of one shell).
- ref/pics/conch/sansalvador.jpg: File:Strombus gigas shell (queen conch) (San Salvador Island, Bahamas) 1 (15955706170).jpg (Wikimedia Commons, CC BY 2.0, James St. John), 1280 px thumb; colour/lip reference. Both 2026-11-20 for the 4-view conch (motion/conch_turn_prompt.txt).
- Bubble-tip anemone (Entacmaea quadricolor), kind `bta`, 2026-11-21. Target: ref/target/bta.png = reference video t 20 s crop (pale lavender ball, right of the reef). Real photos ref/candidates/bta/ (iNaturalist, CC BY): i76 = photo 48531373 (c) Dan Schofield; i103 = photo 252991244 (c) Susan Prior; i112 = photo 245359278 (c) Juraj Ahel; i119 = photo 120557062 (c) Susan Prior. Gemini pictures made from these + the target (motion/bta_turn_prompt.txt) have no photographer: "Gemini, from the above".
- Cave rock, kind `cave`, 2026-11-22. Inputs: ref/pics/cave/vid_rock_crop + vid_cave_x3 = reference video crops at 0.5 s (rock pile and cave). Pictures ref/pics/cave/cave_turn.png (2x2 turnaround) and top.png made by free Gemini in the owner's Chrome from those crops + motion/cave_turn_prompt.txt: no photographer, no real photo used. Model models/coral/cave.glb is our own geometry (tools/cave_build.py), painted from those pictures.
- Mushroom coral skins (models/coral/mush_a.png, mush_b.png; ref/pics/mushroom/): "Scheibenanemone 3.jpg" by User:Haplochromis, CC BY-SA 3.0,
  https://commons.wikimedia.org/wiki/File:Scheibenanemone_3.jpg ; "Scheibenanemone2.JPG" by User:Haplochromis, public domain,
  https://commons.wikimedia.org/wiki/File:Scheibenanemone2.JPG

- 2026-11-23 colour tables (tools/photo_lut.py): Turbinaria reniformis, Ras Muhammad, Egypt (Commons 'Coral (Turbinaria reniformis), parque nacional Ras Muhammad, Egipto, 2022-03-27, DD 182.jpg', Diego Delso, CC BY-SA 4.0) -> turb0; Cypraecassis rufa shell (Commons 'Cypraecassis rufa (cameo helmet snail) (eastern coast of Africa) 1.jpg', James St. John, CC BY 2.0) -> helmet0; maze gonia0R from the existing ref/target/mazers.png minus its algae patch.
| `ref/pics/clam/src_245378293.jpg` (fluted giant clam, Tridacna squamosa, living; structure source for Gemini views -> clam build) | https://www.inaturalist.org/observations/143089843 (photo 245378293) | Juraj Ahel | CC BY | downloaded 2026-11-25; candidates in ref/pics/clam/cands/ are iNaturalist CC0/CC BY/CC BY-SA, unused |
| `ref/pics/zoanthid/src_458462864.jpg` (zoanthid mat, Zoanthus gigantus, living, brown discs + pale tentacle rims; structure source for Gemini views -> zoanthid build) | https://www.inaturalist.org/observations/255832790 (photo 458462864) | Susan Prior | CC BY | downloaded 2026-11-25; candidates in ref/pics/zoanthid/cands/ are iNaturalist CC0/CC BY/CC BY-SA (list builds/zoanthid/cands.txt), unused |
| `ref/pics/dipl/src_595260455.jpg` (grooved brain coral, Diploria labyrinthiformis, living dome; structure source for Gemini views -> dipl build) | https://www.inaturalist.org/observations/328491291 (photo 595260455) | Pauline Walsh Jacobson | CC BY | downloaded 2026-11-30; candidates ref/candidates/brains/ (list.txt) are iNaturalist CC0/CC BY/CC BY-SA, unused |
| `ref/pics/colp/src_369396222.jpg` (boulder brain coral, Colpophyllia natans, living colony) | https://www.inaturalist.org/observations/208770514 (photo 369396222) | Alex Doyle | CC BY | downloaded 2026-11-30 |
| `ref/pics/trach/src_347316447.jpg` (open brain coral, Trachyphyllia geoffroyi, living, green/cream) | https://www.inaturalist.org/observations/197229954 (photo 347316447) | portioid | CC BY | downloaded 2026-11-30 |
| `ref/pics/platy/src_104139420.jpg` (lesser valley brain coral, Platygyra sp., living dome) | https://www.inaturalist.org/observations/64742543 (photo 104139420) | Robin White | CC BY | downloaded 2026-11-30 |
| `ref/pics/acan/src_315696857.jpg` (Acan brain, Micromussa lordhowensis, living, orange centres / cream rims) | https://www.inaturalist.org/observations/181174274 (photo 315696857) | Susan Prior | CC BY | downloaded 2026-11-30; candidates ref/candidates/brains2/ (list.txt), unused |
| `ref/pics/cyn/src_580744911.jpg` (button coral, Cynarina lacrymalis, living, teal / white) | https://www.inaturalist.org/observations/321145066 (photo 580744911) | Pierre Pericard | CC BY | downloaded 2026-11-30 |
| `ref/pics/scoly/src_421121692.jpg` (Scolymia sp., living, red disc) | https://www.inaturalist.org/observations/236689461 (photo 421121692) | Dan Schofield | CC BY | downloaded 2026-11-30 |
| `ref/pics/tower/photo.jpg` (2048 px) -> Gemini level views `ref/pics/tower/` -> `models/coral/tower*` (tower rock, builds/tower/ROUTE.md) | https://commons.wikimedia.org/wiki/File:Live_Rock_Aquatic_Collection_1.jpg | Coughdrop12 | CC BY-SA 4.0 | reference for Gemini's pictures of a tall rock of the same kind; the model is our own geometry |
| `ref/pics/terrace/photo.jpg` (= the tower's photo) -> Gemini level views `ref/pics/terrace/` -> `models/coral/terrace*` (terrace rock, builds/terrace/ROUTE.md) | https://commons.wikimedia.org/wiki/File:Live_Rock_Aquatic_Collection_1.jpg | Coughdrop12 | CC BY-SA 4.0 | reference for Gemini's pictures of a low terrace of the same rock; the model is our own geometry |
| `ref/pics/cover/Armor_of_God_Zoanthid.jpg` (zoanthid, aquarium colour form) | https://commons.wikimedia.org/wiki/File:Armor_of_God_Zoanthid.jpg | la.kien | CC BY 2.0 | downloaded 2026-12-01, cover-mat options for the new rocks |
| `ref/pics/cover/Montipora_aequituberculata_Lizard_I_.jpg` (encrusting Montipora) | https://commons.wikimedia.org/wiki/File:Montipora_aequituberculata,_Lizard_I..jpeg | Anne Hoggett | CC BY 3.0 | downloaded 2026-12-01, cover-mat options |
| `ref/pics/cover/Montipora_aequituberculata_Ningaloo.jpg` (encrusting Montipora) | https://commons.wikimedia.org/wiki/File:Montipora_aequituberculata,_Ningaloo.jpg | Ryan McMinds / Joe Pollock | CC BY 2.0 | downloaded 2026-12-01, cover-mat options |
| `ref/pics/cover/Palythoa_grandis_Sun_Zoanthids_.jpg` (Palythoa grandis) | https://commons.wikimedia.org/wiki/File:Palythoa_grandis_(Sun_Zoanthids).jpg | Nick Hobgood | CC BY-SA 3.0 | downloaded 2026-12-01, cover-mat options |
| `ref/pics/cover/Palythoa_mutuki_Closed.jpg` (Palythoa mutuki, closed) | https://commons.wikimedia.org/wiki/File:Palythoa_mutuki_Closed.jpg | Kai Medina (Mk170101) | CC BY-SA 4.0 | downloaded 2026-12-01, cover-mat options |
| `ref/pics/cover/Swirls_of_montipora_aequituberculata_core_coral.jpg` (encrusting Montipora) | https://commons.wikimedia.org/wiki/File:Swirls_of_montipora_aequituberculata_core_coral.jpg | Jim E Maragos, USFWS | Public domain | downloaded 2026-12-01, cover-mat options |
| `ref/pics/cover/Zoanthid.jpg` (zoanthid colony) | https://commons.wikimedia.org/wiki/File:Zoanthid.jpg | Neil Skene | Public domain | downloaded 2026-12-01, cover-mat options |
| `ref/pics/cover/Zoanthid_Coral_Frag_on_Rock.jpg` (zoanthids on rock) | https://commons.wikimedia.org/wiki/File:Zoanthid_Coral_Frag_on_Rock.jpg | Greg Habermann | CC BY 2.0 | downloaded 2026-12-01, cover-mat options |
| `ref/pics/cover/Zoanthus_dragon_eye.jpg` (Zoanthus 'dragon eye') | https://commons.wikimedia.org/wiki/File:Zoanthus-dragon-eye.jpg | Kazvorpal | CC BY-SA 3.0 | downloaded 2026-12-01, cover-mat options |

| `ref/pics/finger/live_samoa.jpg` -> `models/coral/pori0_photo.png` (living polyp skin tile of kind `finger`, tools/coral_skin.py) + `ref/target/finger_live.png` | https://commons.wikimedia.org/wiki/File:Porites_cylindrica_en_Samoa.jpg | NPS photo - Larry Basch | Public domain | Porites cylindrica, Samoa (same genus and finger form as the P. compressa scan); builds/pori/ROUTE.md |
| `ref/scans/finger/thumb/26584ae6.glb` -> `models/coral/pori1*` (finger coral, kind `finger`, v173) | https://3d.si.edu/object/3d/porites-cocosensis:26584ae6-be3b-4040-9db1-782833053ecb (Porites_cocosensis-20k-thumb.glb) | Smithsonian NMNH, USNM 44339 (holotype, Gibson-Hill 1941) | CC0 | Porites cocosensis Wells 1950 = Porites cylindrica Dana 1846 |
| `ref/pics/morph/Acropora_cervicornis/v098.jpg` -> `models/coral/acro0_photo.png` (staghorn living skin, crop 285,1105,445,1265, tools/coral_skin.py, v176); v030 / v092 / v012 / v047 downloaded, not used | https://commons.wikimedia.org/wiki/File:Acropora_cervicornis_415034118.jpg | Acropora cervicornis, Jay Brasher (v047 258332771, v092 351322380, v012 151663521 also Jay Brasher) | CC BY 4.0 | crop, lighting evened, made seamless |
| `ref/pics/morph/Turbinaria_reniformis/v019.jpg` -> `models/coral/turb0_photo.png` (cup coral living skin, crop 480,720,1152,1392, v176); v007 colour target | https://commons.wikimedia.org/wiki/File:Turbinaria_reniformis,_coralitos.jpg ; v007 https://commons.wikimedia.org/wiki/File:Turbinaria_reniformis_01_by_Line1.JPG | T. reniformis polyps, Ryan McMinds / Joe Pollock; v007 Liné1; v009 Stan Shebs; v000 Diego Delso (not used) | CC BY 2.0; v007 / v009 CC BY-SA 3.0; v000 CC BY-SA 4.0 | crop, lighting evened, made seamless |
| `models/coral/gonia0R_detail.png` + `ref/pics/maze/samoa.jpg` -> `models/coral/gonia0R_photo.png` (maze living colour, v176) | (existing entry: samoa.jpg, NPS / Larry Basch) | Goniastrea favulus, NPS / Larry Basch | public domain | quilted cell tile coloured by the photo's own brightness ramp |
- 2026-12-02 table coral living skin: `ref/candidates/tablec/v032.jpg` -> `models/coral/hyac0_photo.png` (crop 120,120,1560,1560, tools/coral_skin.py): Commons 'Acropora hyacinthus, vista superior.jpg', Kerryn Johns, CC BY 4.0, https://commons.wikimedia.org/wiki/File:Acropora_hyacinthus,_vista_superior.jpg . Colour check only (not shipped): v002 'Acropora hyacinthus 232799216.jpg', Debra Baker, CC BY 4.0; v028 'Acropora hyacinthus, coralitos.JPG', Paul Muir, CC BY 4.0; v025 'Acropora hyacinthus, Samoa A.jpg', NPS / Eva DiDonato, public domain.
- ref/pics/monti/v002.jpg: 'Leaf plate montipora.gk.jpg', Grendelkhan, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Leaf_plate_montipora.gk.jpg (plating Montipora: shape + red-orange form; Gemini top / front views monti_top.png, monti_front.png drawn from it, 2026-12-02)
- ref/pics/monti/v011.jpg: 'Vi - Montipora capricornis - 4.jpg', Emőke Dénes, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Vi_-_Montipora_capricornis_-_4.jpg (cream-green form)
- ref/pics/monti/v010.jpg: 'Vi - Montipora capricornis - 2.jpg', Emőke Dénes, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Vi_-_Montipora_capricornis_-_2.jpg (green form)
- ref/pics/monti/v009.jpg: 'Vi - Montipora capricornis - 1.jpg', Emőke Dénes, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Vi_-_Montipora_capricornis_-_1.jpg
- ref/pics/monti/v003.jpg: 'Montipora capricornis 1.jpg', Emőke Dénes, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Montipora_capricornis_1.jpg
- ref/pics/monti/v001.jpg: 'Coral and Such (23188059969).jpg', incidencematrix, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Coral_and_Such_(23188059969).jpg (pink form on rock)
- ref/pics/monti/c1.jpg: 'Montipora capricornis.JPG', PilarMeca, CC BY 3.0, https://commons.wikimedia.org/wiki/File:Montipora_capricornis.JPG (lilac whorled form; lilac tissue colour for the v2 wall plates, 2026-12-02)
- ref/pics/monti/c2.jpg: 'Montipora capricornis 2.JPG', PilarMeca, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Montipora_capricornis_2.JPG (same lilac form, structure reference)
| `ref/pics/chunk/photo.jpg` (2585 px) -> Gemini level views `ref/pics/chunk/` -> `models/coral/chunk*` (rock chunks with shelves, builds/chunk/ROUTE.md); since v233 also `models/coral/rock_live.jpg` (colour + grain of every rock, tools/live_tile.py) | https://commons.wikimedia.org/wiki/File:Coralline_algae_encrusted_live_rock.jpg | Nat Tarbox | CC BY 2.0 | downloaded 2026-12-02; reference for Gemini's pictures of rock chunks of the same live rock; the models are our own geometry |
| ref/pics/encr/green.jpg | Montipora aequituberculata, Lizard I. (encrusting colony; shape + green form) | Anne Hoggett | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Montipora_aequituberculata,_Lizard_I..jpeg |
| ref/pics/encr/tan.jpg | Montipora verrucosa (encrusting; tan colour form) | NPS photo - Eva DiDonato | Public domain | https://commons.wikimedia.org/wiki/File:Montipora_verrucosa.jpg |
| ref/pics/encr/purple.jpg | Montipora verrucosa 2 (encrusting; purple colour form) | NPS photo - Larry Basch | Public domain | https://commons.wikimedia.org/wiki/File:Montipora_verrucosa_2.jpg |
| models/raw/sf_inbox/coralcommunity_4k.glb | 'Compact Coral Community (Whitsundays Islands)', living plate/encrusting coral photogrammetry (source scan for the plate colonies, 2026-12-03) | Marco Ka Ho Cheung (@MarcoKHC) | CC BY 4.0 | https://sketchfab.com/3d-models/compact-coral-community-whitsundays-islands-7a1ec7e990f54c028b10ef1fe714c0c6 |
| models/raw/sf_inbox/turbinaria_skel.glb | 'Turbinaria sp. skeleton' (UCD collection, photogrammetry; shape source for the scroll-plate colonies, 2026-12-03) | TheRLab (@therlab) | CC BY 4.0 | https://sketchfab.com/3d-models/turbinaria-sp-skeleton-6911cb95564d49beaba52d8e9e62ffab |
| ref/pics/cover/palythoa_carib.jpg | 'Palythoa caribaeorum' (living colony; polyp skins of the zoa4 zoanthid colonies, 2026-12-03) | Jean Bize | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Palythoa_caribaeorum.jpg |
| ref/pics/cover/palythoa_tuberc.jpg | 'Palythoa tuberculosa-2' (living colony; zoa4 second form, off by default) | Chaloklum Diving | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Palythoa_tuberculosa-2.jpg |
| `ref/pics/trachred/src_500487729.jpg` | open brain coral, Trachyphyllia geoffroyi, living, orange-red form (skin colour of the open brain from v193: tools/glb_recolour.py --lch) | Tom Heijnen | CC BY | https://www.inaturalist.org/observations/278730845 (photo 500487729), downloaded 2026-12-04 |
| `ref/pics/trachred/src_326870305.jpg` | open brain coral, Trachyphyllia geoffroyi, living, salmon/yellow form (tried, not used: reads gold in the tank) | Debra Baker | CC BY | https://www.inaturalist.org/observations/186973044 (photo 326870305), downloaded 2026-12-04 |

- 2026-12-21 clownfish re-skin: ref/candidates/clown_full/i33.jpg = the full-size original of iNaturalist photo 265708494, (c) Lyu yi-chi, CC BY, https://www.inaturalist.org/photos/265708494. ref/pics/clown_nofin.png (same photo, side fin removed) and ref/pics/clown_top_src2.png (view from above) = Gemini in the owner's Chrome, made from that photo.
- Blue damselfish v201: side photo https://commons.wikimedia.org/wiki/File:Chrysiptera_cyanea_Gratwicke.jpg, Brian Gratwicke, CC BY 2.0 (recoloured, side fin removed and belly fin lowered with Gemini); colour measured from https://www.inaturalist.org/photos/456069568, (c) Jim Moore (Maryland), CC BY.
- Gravel v202: `models/sand_pebble.jpg`, `models/sand_pebble_n.jpg` from https://polyhaven.com/a/gravel_floor_02 (Dimitrios Savva photography, Jenelle van Heerden processing), CC0. Candidates looked at in ref/candidates/gravel (Poly Haven, CC0).
- Cup coral cupf v203: https://www.inaturalist.org/photos/758994103, (c) freefri_, CC BY (Montipora foliosa) -> four views drawn from it with the free Gemini (ref/pics/cupf/) -> models/coral/cupf*.glb (tools/cup_build.py).
- Moon coral fvit v206: https://www.inaturalist.org/photos/397315314, (c) portioid, CC BY (Dipsastraea) and honeycomb coral fvgr v206: https://www.inaturalist.org/photos/396367889, (c) portioid, CC BY (Favites) -> five views each drawn with the free Gemini (ref/pics/fvit, ref/pics/fvgr) -> models/coral/fvit*.glb, fvgr*.glb (tools/cells_build.py).

- Bubble coral `plero` (2026-12-21): line pattern and shape from 'Coral burbuja (Plerogyra sinuosa), Anilao, Filipinas, 2023-08-21, DD 40.jpg', Diego Delso, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Coral_burbuja_(Plerogyra_sinuosa),_Anilao,_Filipinas,_2023-08-21,_DD_40.jpg (changes: sixteen bubbles cut out, skin and light kept, recoloured pink)

- Host anemone (2026-12-21): column texture cut from https://www.inaturalist.org/photos/321543223, (c) portioid, CC BY; shape and colours read from photos 443696086 (desertnaturalist, CC BY), 328446616 (portioid, CC BY), 775149387 (Ioannis Magouras, CC BY), 151239028 and 168495752 (CC0).

## New fish v213 (2026-12-22)
- Cleaner wrasse side: https://www.inaturalist.org/observations/194433691 (photo 341769642), (c) portioid, CC BY; anatomy reference https://www.inaturalist.org/observations/325455227 (photo 589257996), (c) Georgina Jones, CC BY-SA.
- Firefish side: Diego Delso, CC BY-SA 4.0, Wikimedia Commons (Mauricio, 2025-09-24, DD 78); from above: iNaturalist photo 396367664, (c) portioid, CC BY.
- Sea goldie female: iNaturalist photo 19548663, (c) Ewout Knoester, CC BY-SA; male: photo 168041814, CC0; from above: photo 147321937, CC0.
- Head-on and top plates ref/pics/inbox/*_views.png: Gemini in the owner's Chrome, made from those photos.
- Clips, measured only (Kora27, CC BY-SA 4.0): https://commons.wikimedia.org/wiki/File:Papageifisch_und_Bluestreak_cleaner_wrasse_(Labroides_dimidiatus)._DSCF7019.webm ; https://commons.wikimedia.org/wiki/File:Rotbarbe_(Mullus_barbatus)_und_Putzerlippfisch_(Labroides_dimidiatus)_im_Roten_Meer_DSCF1253.webm ; https://commons.wikimedia.org/wiki/File:Mittelmeer-Fahnenbarsch_(Anthias_anthias)._Антиасы_DSCF5313.webm

## Lionfish v2 (2026-12-22)
- ref/pics/lionfish2_{body,fan,front}_gemini.png: Gemini in the owner's Chrome, made from Commons photos by Michael Gaebler (v009, CC BY-SA 3.0), Derek Ramsey (v229, CC BY-SA 2.5), Hannes Grobe/AWI (lionfish.jpg, CC BY 3.0) and Jens Petersen (v198, head-on, CC BY 2.0); addresses in ref/candidates/lionfish_all/SOURCES.md.

## Big fish v229 (2026-12-22)
- Queen triggerfish side: https://www.inaturalist.org/photos/58815139, (c) Matteo Cassella, CC BY-SA; plate references photos 381083065 ((c) Pauline Walsh Jacobson, CC BY), 361642849 and 449811188 ((c) Jay Brasher, CC BY).
- Queen angelfish side: https://www.inaturalist.org/photos/252021990, (c) Dan Schofield, CC BY; plate references photos 177076797, 320139768, 264285066 ((c) Pauline Walsh Jacobson, CC BY).
- Blueface angelfish side: https://www.inaturalist.org/photos/250147365, (c) Ioannis Magouras, CC BY; plate references photos 46101572 ((c) desertnaturalist, CC BY), 420237002 (CC0).
- Head-on and top plates, side fins taken off the flank, queen angel's belly fin lowered (ref/pics/inbox/{queentrigger,queenangel,blueface}_*.png): Gemini in the owner's Chrome, made from those photos.
- Clips, measured only (Kora27, CC BY-SA 4.0): https://commons.wikimedia.org/wiki/File:Balistapus_undulatus._Orangestreifen-Dr%C3%BCckerfisch_DSCF9068.webm and ..._DSCF5376.webm

## Study clips 2026-12-23 (motion/clips, measured only, never shipped)
- tang_zebrasoma3037, tang_veliferum3588, tang_zebrasoma2794, emperor_kora5061, emperor_kora0228 (.webm): Kora27, CC BY-SA 4.0, Wikimedia Commons (files ending DSCF3037, DSCF3588, DSCF2794, DSCF5061, DSCF0228).
- tang_cleaned_mata_gijon.webm: Vassia Atanassova - Spiritia, CC BY 3.0, https://commons.wikimedia.org/wiki/File:Labroides_dimidiatus_cleaning_Acanthurus_mata_-_Gijon_Aquarium_-_2015-07-02.webm
- tang_coeruleus261120.webm: TropicLens, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Blue_Tang_aka_Acanthurus_coeruleus_-_261120.webm
- angel_whiterock.webm: Shoeless & Barefoot, CC BY 3.0, https://commons.wikimedia.org/wiki/File:Angel_Fish_at_White_Rock.webm
- bluetang_ifremer78698.webm: Dominique Pelletier, CC BY 4.0, Wikimedia Commons, "First records of the species Paracanthurus hepatus at the Chesterfield-Bellona reef complex in the Coral Sea Marine Park (Ifremer 00675-78698).webm"
- 2026-12-23 small-fish study (behaviour / breathing; only measured numbers used), motion/clips/: `clown_bicinctus4749.webm` = "Anemonefish (clownfisch) im Roten Meer in Ägypten DSCF4749.webm", Kora27, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Anemonefish_(clownfisch)_im_Roten_Meer_in_%C3%84gypten_DSCF4749.webm ; `clown_bicinctus4707.webm` = "Rotmeer-Anemonenfisch (Amphiprion bicinctus) im Roten Meer in Ägypten DSCF4707.webm", Kora27, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Rotmeer-Anemonenfisch_(Amphiprion_bicinctus)_im_Roten_Meer_in_%C3%84gypten_DSCF4707.webm ; `breath_redhind.webm` and `breath_redhind_1080.webm` = "Red Hind (Epinephelus guttatus) - August 2026.webm", TropicLens, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Red_Hind_(Epinephelus_guttatus)_-_August_2026.webm ; `breath_tauvina3176.webm` = "Epinephelus tauvina. Greasy grouper. Групер таувина.DSCF3176.webm", Kora27, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Epinephelus_tauvina._Greasy_grouper._%D0%93%D1%80%D1%83%D0%BF%D0%B5%D1%80_%D1%82%D0%B0%D1%83%D0%B2%D0%B8%D0%BD%D0%B0.DSCF3176.webm
- 2026-12-23 sharpened skins (cleaner, regal, emperor, french, yellowtang, bluetang): fine detail from Gemini redraws of our own skins (`ref/pics/sharp/g_<id>.png`, free Gemini in Chrome); base photos and their licences as listed above for each fish
- 2026-12-23 queen trigger's mouth: lip skin from a Gemini side view (`ref/pics/mouth/g_side.png`, free Gemini in Chrome; `g_front.png` not used, human teeth) made from crops of real photos: Pauline Walsh Jacobson, CC BY, iNaturalist photos 381083061, 381083055, 381083064 (`ref/pics/mouth/real_mouths.png`)
- 2026-12-23 mouths of the other 20 fish: lip skin from Gemini redraws of our own skins (`ref/pics/mouth/gs0-4.png`, `gs4f.png`, free Gemini in Chrome); base photos and their licences as listed above for each fish
- 2026-12-23 foreheads: `ref/pics/regal_brow_src.png` = crop of iNaturalist photo 577596592, Debra Baker, CC BY; `ref/pics/french_brow_src.png` = crop of iNaturalist photo 392635957, Dan Schofield, CC BY 4.0; the other foreheads reuse the front pictures `ref/pics/<id>_front_cut.png` already in the project, or the fish's own side skin (copperband, clown trigger)

- 2026-12-23 rock skin (v249): `builds/rock249/src/coral_fort_wall_02_*` = "Coral Fort Wall 02" (scan of a real coral-stone wall, 0.99 m), Dimitrios Savva, Poly Haven, CC0, https://polyhaven.com/a/coral_fort_wall_02 ; `coral_fort_wall_01_*` (same site, CC0) downloaded, not used. Tiles made by `tools/rock_tile.py`. The reef sound (`src/sound.js`) is computed, no recordings.
- 2026-12-23 fusilier school (v250): `ref/pics/fusilier.jpg` = iNaturalist observation photo 336312963, CC0 (shape and skin of `models/school.json/.jpg`). Looked at only: `fusilier_alt.jpg` 64075361 and `fusilier_front.jpg` 450706205, Georgina Jones, CC BY-SA, iNaturalist.
- 2026-12-23 soft corals (v250), looked at only, nothing of them is in the tank: `ref/pics/leather/lead_201842726.jpg` Giancarlo, CC BY; `open_150632259.jpg` CC0; xenia photos 149619656 and 149619667, CC0; all iNaturalist.

- 2026-12-23 v253, all made with the free Gemini in Chrome from words only (no photo copied), in `ref/pics/inbox/`: `lob_0/1/2.png` (red Lobophyllia: top, height map, front; `lobo3`), `fav_0/1.png` (honeycomb: top, height map; `fvwild`), `rockg_0/1.png` (living rock + height map; `rockgem_c/n.jpg`, feet of both corals), `xen_0/1.png` (xenia colony; its flesh = `xenskin.jpg`).
- 2026-12-24 toadstools + xenia (v259), IN the tank (`src/softcoral.js`), all iNaturalist: body shape and stalk skin = photo 178227490, Pauline Walsh Jacobson, CC BY (observation 106129587); flowers = 620389571, Debra Baker, CC BY (340870351); cap flesh = 460922430, Debra Baker, CC BY (256998669); xenia arms = 757149932, Slunky, CC BY (411568039). Copies in `ref/pics/leather/v259/`, `ref/pics/xenia/`. Sent to the free shape service, not used: 621322771 Jay Brasher CC BY, 244400163 CC0, 382738607 Debra Baker CC BY and photo 055 of `builds/toad259/photos.txt`.
- 2026-12-24 xenia bodies + clownfish anemone (v260), IN the tank, all iNaturalist. Xenia stalk and head outlines = photos 676888862, Debra Baker, CC BY (observation 370527598); 382738607, Debra Baker, CC BY (216440391; also the stalk skin); 757149932, Slunky, CC BY (411568039). Xenia stem skin = 334077125, Georgina Jones, CC BY-SA (190552546). Anemone shape and lay of the tentacles = 328446616, portioid, CC BY; tentacle thickness = 168495752, CC0; tentacle skin and column skin = 443696086, desertnaturalist, CC BY (248336053). Made but not used: 321543223, portioid, CC BY; 775149387, Ioannis Magouras, CC BY. Copies in `ref/pics/xenia/`, `ref/pics/hostanem/`.
- 2026-12-24 toadstools (v261), IN the tank: the cap's carpet of flowers = iNaturalist photo 150632259, CC0 (`ref/pics/leather/v259/150632259.jpg`); flower stems = 620389571, Debra Baker, CC BY (observation 340870351).
- 2026-12-24 sand ripples (v262), IN the tank (`src/seabed.js`): 3D scan of beach sand, ambientCG.com Ground061, CC0 (`ref/pics/sand/Ground061/`).

- 2026-12-24 seashells (v270), IN the tank: four sheets made with the free Gemini in Chrome from words only (`ref/pics/shells/*_sheet.png`); murex shape from its sheet by the free Hunyuan3D-2mv service.

- `ref/pics/wreck/*.png` (ship, wood, metal, clay, soft corals, crusts): made with the free Gemini in the owner's Chrome, 2026-12-27. Used by The Wreck.

- THE WRECK's shark, 2026-12-27. Real photos used ONLY as reference (never as skin), iNaturalist, all CC BY, Carcharhinus amblyrhynchos: Daniel Benak (photo 229383492), Ioannis Magouras (770353260), mikedesi (594494811), cello caruso-turiello (343593297), Jay Brasher (593679320), Jay Paroline (646430765, 646453315), Mike Burnett (631707193). `ref/candidates/shark_inat/`.
- Shark mouth reference, Wikimedia Commons: Triaenodon obesus lower jaw, Jean-Lou Justine, CC BY-SA 3.0; Carcharhinus perezi feeding, Joi Ito, CC BY 2.0 (two photos); Carcharhinus perezii San Pedro Belize DD 65 and DD 66, Diego Delso, CC BY-SA 4.0; Mueller & Henle plate, public domain. `ref/candidates/shark_mouth/`.
- Shark clips looked at for motion, Commons: Grey reef shark near Sipadan, Emma Tolmie, CC BY 3.0; aerial blacktip reef shark, Lady Musgrave Island, Adam Fish, CC BY 3.0. `motion/clips/shark_side.webm`, `shark_top.webm`.
- `ref/pics/wreck/shark_side/top/gape/under.png`: made with the free Gemini in the owner's Chrome from those references; the shark's skin comes from these.
- THE WRECK's hold, 2026-12-27: `ref/pics/wreck/garden_*.png`, `chest_skins.png`, `moray_side.png` = free Gemini in the owner's Chrome. Ballast stones: Poly Haven (polyhaven.com), CC0: 'rock_07' (Jenelle van Heerden), 'namaqualand_boulder_05' (Jenelle van Heerden, Dario Barresi). `ref/scans/ph/`.

## New fish 2026-12-27, first ten (`ref/candidates/new10/`; shapes and skins = pictures made from these with the free Gemini in the owner's Chrome, `ref/pics/inbox/<id>_side/_views.png`)
- moorish/side_1.jpg | https://commons.wikimedia.org/wiki/File:%C3%8Ddolo_moro_(Zanclus_cornutus),_Anilao,_Filipinas,_2023-08-25,_DD_233.jpg | Diego Delso | CC BY-SA 4.0
- moorish/side_2.jpg | https://commons.wikimedia.org/wiki/File:Moorish_idol_(Zanclus_cornutus)_(28038957078).jpg | Rickard Zerpe | CC BY 2.0
- moorish/side_3.jpg | https://commons.wikimedia.org/wiki/File:%C3%8Ddolo_moro_(Zanclus_cornutus),_Los_Cabos,_Baja_California,_M%C3%A9xico,_2024-12-17,_DD_54.jpg | Diego Delso | CC BY-SA 4.0
- moorish/quarter_1.jpg | https://commons.wikimedia.org/wiki/File:Oniria_-_Poisson_157.jpg | Tylwyth Eldar | CC BY-SA 4.0
- mandarin/side_1.jpg | https://commons.wikimedia.org/wiki/File:Synchiropus_splendidus_01.jpg | Llez | CC BY-SA 3.0
- mandarin/side_2.jpg | https://commons.wikimedia.org/wiki/File:Synchiropus_splendidus_2_Luc_Viatour_cropped.png | Synchiropus_splendidus_2_Luc_Viatour.jpg: Luc Viatour derivative work: Geronimo20 (talk) | CC BY-SA 3.0
- mandarin/side_3.jpg | https://commons.wikimedia.org/wiki/File:Lembeh76_5-12-11_-_140_bright_batik_(6569446419).jpg | Lakshmi Sawitri | CC BY 2.0
- mandarin/front_1.jpg | https://commons.wikimedia.org/wiki/File:Spotted_mandarin_in_Barcelona_Oceanarium_(23817694514).jpg | yakovlev.alexey from Moscow, Russia | CC BY-SA 2.0
- tusk/side_1.jpg | https://commons.wikimedia.org/wiki/File:Harlequin_Tuskfish,_Daydream_Island,_Australia_imported_from_iNaturalist_photo_38815846_(cropped).jpg | (c) Attila Oláh, some rights reserved (CC BY) | CC BY 4.0
- tusk/side_2.jpg | https://commons.wikimedia.org/wiki/File:Choerodon_fasciatus.jpg | Leonard Low from Australia | CC BY 2.0
- tusk/side_3.jpg | https://commons.wikimedia.org/wiki/File:Choerodon_fasciatus_DMM.jpg | Totti | CC BY-SA 4.0
- miniata/side_1.jpg | https://commons.wikimedia.org/wiki/File:Coral_grouper_(Cephalopholis_miniata)_-_49878455087_(1).jpg | Rickard Zerpe | CC BY 2.0
- miniata/side_2.jpg | https://www.inaturalist.org/photos/19606082 (observation https://www.inaturalist.org/observations/13373516) | (c) Ewout Knoester, some rights reserved (CC BY-SA) | CC-BY-SA
- miniata/side_3.jpg | https://www.inaturalist.org/photos/340299747 (observation https://www.inaturalist.org/observations/193705051) | (c) portioid, some rights reserved (CC BY) | CC-BY
- miniata/front_1.jpg | https://www.inaturalist.org/photos/170210887 (observation https://www.inaturalist.org/observations/101885352) | (c) Georgina Jones, some rights reserved (CC BY-SA) | CC-BY-SA
- miniata/quarter_1.jpg | https://www.inaturalist.org/photos/15649490 (observation https://www.inaturalist.org/observations/11083996) | (c) Georgina Jones, some rights reserved (CC BY-SA) | CC-BY-SA
- clowntang/side_1.jpg | https://www.inaturalist.org/photos/28716595 (observation https://www.inaturalist.org/observations/18753812) | (c) Ewout Knoester, some rights reserved (CC BY-SA) | CC-BY-SA
- clowntang/side_2.jpg | https://www.inaturalist.org/photos/40693586 (observation https://www.inaturalist.org/observations/26219098) | (c) desertnaturalist, some rights reserved (CC BY) | CC-BY
- clowntang/side_3.jpg | https://www.inaturalist.org/photos/32272486 (observation https://www.inaturalist.org/observations/20911564) | (c) Roger Rittmaster, some rights reserved (CC BY) | CC-BY
- clowntang/top_1.jpg | https://www.inaturalist.org/photos/419179708 (observation https://www.inaturalist.org/observations/235681105) | no rights reserved | CC0
- cowfish/top_1.jpg | https://www.inaturalist.org/photos/506729002 (observation https://www.inaturalist.org/observations/282059809) | (c) Doreen, some rights reserved (CC BY) | CC-BY
- moonwrasse/side_1.jpg | https://commons.wikimedia.org/wiki/File:Thalassoma_lunare_2019_(cropped).jpg | Izuzuki | CC BY 4.0
- moonwrasse/side_2.jpg | https://commons.wikimedia.org/wiki/File:L%C3%A1brido_lunar_(Thalassoma_lunare),_Mah%C3%A9,_Seychelles,_2025-09-07,_DD_88.jpg | Diego Delso | CC BY-SA 4.0
- moonwrasse/side_3.jpg | https://commons.wikimedia.org/wiki/File:L%C3%A1brido_lunar_(Thalassoma_lunare),_Nosy_Tanikely,_Madagascar,_2025-09-19,_DD_05.jpg | Diego Delso | CC BY-SA 4.0
- moonwrasse/quarter_1.jpg | https://www.inaturalist.org/photos/329155245 (observation https://www.inaturalist.org/observations/188119194) | (c) portioid, some rights reserved (CC BY) | CC-BY
- parrot/side_1.jpg | https://commons.wikimedia.org/wiki/File:Cetoscarus_ocellatus.jpg | no author on the file page; Wikimedia Commons uploader Rling | CC BY-SA 3.0
- parrot/side_2.jpg | https://commons.wikimedia.org/wiki/File:Cetoscarus_ocellatus_Great_Barrier_Reef.jpg | Leonard Low from Australia | CC BY 2.0
- parrot/side_3.jpg | https://commons.wikimedia.org/wiki/File:Adult_male_Cetoscarus_ocellatus.png | Danielle.ihde | CC0
- parrot/top_1.jpg | https://www.inaturalist.org/photos/615556586 (observation https://www.inaturalist.org/observations/338478646) | (c) Jan Ebr & Ivana Ebrová, some rights reserved (CC BY) | CC-BY
- parrot/quarter_1.jpg | https://www.inaturalist.org/photos/615042273 (observation https://www.inaturalist.org/observations/338232352) | (c) Jan Ebr & Ivana Ebrová, some rights reserved (CC BY) | CC-BY
- cowfish/side_1.jpg | https://commons.wikimedia.org/wiki/File:Longhorn_cowfish.jpg | Julia Sumangil | CC BY-SA 4.0
- cowfish/side_2.jpg | https://commons.wikimedia.org/wiki/File:Lactoria_cornuta_SeaDonuts2.jpg | Totti | CC BY-SA 4.0
- cowfish/side_3.jpg | https://commons.wikimedia.org/wiki/File:Lactoria_cornuta_0026.jpg | AlixSaz | CC BY-SA 4.0
- cowfish/front_1.jpg | https://commons.wikimedia.org/wiki/File:Lactoria_cornuta_(29457894161).jpg | Christian Gloor from Wakatobi Dive Resort, Indonesia | CC BY 2.0
- flame | https://commons.wikimedia.org/wiki/File:Centropyge_loricula_1.jpg | Dieter Karner | CC BY 2.0
- masked/delso_DD43.jpg | https://commons.wikimedia.org/wiki/File:Pez_mariposa_del_mar_Rojo_(Chaetodon_semilarvatus),_mar_Rojo,_Egipto,_2023-04-14,_DD_43.jpg | Diego Delso | CC BY-SA 4.0
Clips looked at for motion (only numbers used):
| file | author, licence | what |
|---|---|---|
| flame_commons.webm | Bruce Carlson, CC BY 3.0 | C. loricula, wild, Johnston Atoll, 52 s |
| flame_ifremer78689.webm | Ifremer, CC BY 4.0 | too far away to use |
| cowfish_cattolica.webm | Horcrux92, CC BY-SA 4.0 | L. cornuta, aquarium, 13 s (best clip) |
| mandarin_dragonet.webm | Dirk1981, CC BY-SA 4.0 | picturesque dragonet S. picturatus (congener), aquarium, 13 s |
| parrot_ocellatus4486.webm | Kora27, CC BY-SA 4.0 | Cetoscarus (yellow-backed phase, not a terminal male) |
| parrot_bicolor6130.webm | Kora27, CC BY-SA 4.0 | Cetoscarus grazing, shallow |
| miniata_argus9095.webm | Kora27, CC BY-SA 4.0 | Cephalopholis argus (congener) |
| masked_semilarvatus3680.webm | Kora27, CC BY-SA 4.0 | C. semilarvatus pair |
| longnose_semilarvatus2191.webm (was here) | Kora27, CC BY-SA 4.0 | C. semilarvatus pair |
| powderblue_sohal*.webm (were here) | | proxy for A. lineatus |
No Commons clip found for Zanclus, Choerodon, T. lunare, A. lineatus (a T. rueppellii clip exists, DSCF6063, only in full size: not taken).

## Photos behind the second ten new fish (2026-12-27; given to Gemini as reference, originals in ref/candidates/new10b/)
| file | page | author | licence |
|---|---|---|---|
| picasso/side_1.jpg | https://www.inaturalist.org/photos/473649583 | (c) Darren Obbard (CC BY) | CC BY |
| picasso/side_2.jpg | https://www.inaturalist.org/photos/700044857 | (c) M Rutherford (CC BY) | CC BY |
| achilles/side_1.jpg | https://www.inaturalist.org/photos/32272496 | (c) Roger Rittmaster (CC BY) | CC BY |
| achilles/side_2.jpg | https://www.inaturalist.org/photos/204275553 | (c) Don Loarie (CC BY) | CC BY |
| bicolor/side_1.jpg | https://www.inaturalist.org/photos/555071224 | (c) Debra Baker (CC BY) | CC BY |
| bicolor/side_2.jpg | https://www.inaturalist.org/photos/618009189 | (c) Debra Baker (CC BY) | CC BY |
| foxface/side_1.jpg | https://www.inaturalist.org/photos/250923874 | (c) Ioannis Magouras (CC BY) | CC BY |
| foxface/side_2.jpg | https://www.inaturalist.org/photos/463479706 | (c) Piotr Lukasik (CC BY) | CC BY |
| banner/side_1.jpg | https://www.inaturalist.org/photos/299073759 | (c) portioid (CC BY) | CC BY |
| banner/side_2.jpg | https://www.inaturalist.org/photos/332636419 | (c) portioid (CC BY) | CC BY |
| boxfish/side_1.jpg | https://www.inaturalist.org/photos/431077142 | (c) Bernard DUPONT (CC BY) | CC BY |
| boxfish/quarter_1.jpg | https://www.inaturalist.org/photos/261419281 | (c) Darren Obbard (CC BY) | CC BY |
| sweetlips/side_1.jpg | https://www.inaturalist.org/photos/188856866 | (c) Emanuele Santarelli (CC BY-SA) | CC BY-SA |
| sweetlips/side_2.jpg | https://www.inaturalist.org/photos/28716576 | (c) Ewout Knoester (CC BY-SA) | CC BY-SA |
| banggai/side_1.jpg | https://www.inaturalist.org/photos/361046146 | (c) portioid (CC BY) | CC BY |
| banggai/side_2.jpg | https://www.inaturalist.org/photos/350071407 | (c) Pauline Walsh Jacobson (CC BY) | CC BY |
| hawkfish/side_1.jpg | https://www.inaturalist.org/photos/86866028 | (c) Dan Schofield (CC BY) | CC BY |
| hawkfish/side_2.jpg | https://www.inaturalist.org/photos/616177912 | (c) Micha Baum (CC BY-SA) | CC BY-SA |
| xmaswrasse/side_1.jpg | https://www.inaturalist.org/photos/12781018 | (c) Meghan Cassidy (CC BY-SA) | CC BY-SA |
| xmaswrasse/side_2.jpg | https://www.inaturalist.org/photos/461282714 | no rights reserved | CC0 |

## Fish fix 2026-12-28
- Longnose v2 (`models/longnose.png`) from `ref/candidates/longnose_all/v019.jpg`: Diego Delso, CC BY-SA 4.0.
- Female goldie v2 (`models/goldief.png`): https://www.inaturalist.org/photos/61432447, Micha Baum, CC BY-SA.
- `ref/pics/sharp/g_*.png`: Gemini (free, owner's Chrome) sharpened versions of our own source pictures; `g_gramma`, `g_firefish` added this day.

## Queen conch 2 (2026-12-29)
- `ref/pics/conch/lip4.jpg` (shape and skin of `models/coral/conch2.glb`): File:Aliger gigas 770202754.jpg, Wikimedia Commons, Melissa Mullins (iNaturalist user 31422), CC BY 4.0.
- `ref/pics/conch/margarita_full.jpg` (knobs): File:Lobatus gigas from Isla Margarita.jpg, Wikimedia Commons, CC0.
- `ref/pics/conch/nmfs.jpg` (looked at only): File:Conch shell 2.jpg, Wikimedia Commons, uploader Brian0918, CC BY-SA 3.0.

## Living snails (2026-12-29, `ref/pics/snail/live/`, all iNaturalist, all CC BY 4.0)
- Triton's trumpet: photos 433685367, 578347673, 578347688, 578347706, 355037821 by robin_dive_diva (observations 243227213, 319913200, 201155955) = foot, shell and trapdoor skins; 430494454 by michael_bommerer (241534707) = crust; 101799699 desertnaturalist (63434459) and 210855141 bda_biodiversity (124402601) = looked at only.
- Queen conch: 616811575, 616811587 by djscho (339109520) = shell crust and body skin; 689163706, 308481068 by coralreefdreams (376898923, 177372241) = eye rings; 363566066 by robin_dive_diva (205602944) = looked at only.
- Murex skin photos 508228900, 485604374 (iNaturalist) and the volute film (Commons, CC BY-SA 4.0, motion numbers only): 508228900 (Hexaplex princeps, CC BY): author name not recorded; 485604374 Pauline Walsh Jacobson, CC BY. Film: File:Music Volute (Voluta musica), Commons, CC BY-SA 4.0. Shapes and skins of triton and conch: Gemini (free, owner's Chrome) sheets `ref/pics/snail/sheet/`.

## Living giant clams (2026-12-29)
- Film (measured numbers only): File:Giant clam (Tridacna gigas).webm, Wikimedia Commons, TANAKA Juuyoh, CC BY 2.0.
- `ref/pics/clam/sheet/*.png` (shape and skin): Gemini (free, owner's Chrome), made after these iNaturalist photos (`ref/pics/clam/live/`):
- photo 605878611: Tridacna gigas cc-by (c) WATANABE Hitoshi 渡辺仁, some rights reserved (CC BY) obs 333722095
- photo 605878557: Tridacna gigas cc-by (c) WATANABE Hitoshi 渡辺仁, some rights reserved (CC BY) obs 333722095
- photo 764395273: Tridacna gigas cc-by (c) Bryce Watts-Parker, some rights reserved (CC BY) obs 415151664
- photo 484062981: Tridacna gigas cc-by (c) 呂一起(Lyu yi-chi), some rights reserved (CC BY) obs 269235660
- photo 165747518: Tridacna gigas cc-by (c) Tim, some rights reserved (CC BY) obs 99431407
- photo 776358537: Tridacna gigas cc-by (c) Gregor Bailar, some rights reserved (CC BY) obs 421121061
- photo 760051989: Tridacna squamosa cc-by (c) Rob Foster, some rights reserved (CC BY) obs 413019274
- photo 760051986: Tridacna squamosa cc-by (c) Rob Foster, some rights reserved (CC BY) obs 413019274
- photo 559191441: Tridacna squamosa cc-by (c) Debra Baker, some rights reserved (CC BY) obs 309867069
- photo 404378617: Tridacna maxima cc-by (c) Sean Rigney, some rights reserved (CC BY) obs 227918156
- photo 157403417: Tridacna maxima cc-by (c) natomik, some rights reserved (CC BY) obs 94860172
- photo 64213215: Tridacna maxima cc-by (c) Roger Rittmaster, some rights reserved (CC BY) obs 40519360

## Hawksbill turtle, spotted eagle ray, broadclub cuttlefish (2026-12-30): reference pictures for the Gemini sheets, clips for motion numbers only
- ref/pics/turtle/i4.jpg | iNaturalist photo 229385754 | CC-BY | (c) Daniel Benák, some rights reserved (CC BY) | https://www.inaturalist.org/photos/229385754 | https://www.inaturalist.org/observations/134590177
- ref/pics/turtle/i5.jpg | iNaturalist photo 229385765 | CC-BY | (c) Daniel Benák, some rights reserved (CC BY) | https://www.inaturalist.org/photos/229385765 | https://www.inaturalist.org/observations/134590177
- ref/pics/turtle/i12.jpg | iNaturalist photo 345143371 | CC-BY | (c) Dan Schofield, some rights reserved (CC BY) | https://www.inaturalist.org/photos/345143371 | https://www.inaturalist.org/observations/196092172
- ref/pics/turtle/i16.jpg | iNaturalist photo 8818328 | CC-BY | (c) Rose Zappa, some rights reserved (CC BY) | https://www.inaturalist.org/photos/8818328 | https://www.inaturalist.org/observations/6908410
- ref/pics/turtle/i26.jpg | iNaturalist photo 233612278 | CC-BY | (c) Robin White, some rights reserved (CC BY) | https://www.inaturalist.org/photos/233612278 | https://www.inaturalist.org/observations/136843885
- ref/pics/turtle/i28.jpg | iNaturalist photo 253554124 | CC-BY | (c) Dan Schofield, some rights reserved (CC BY) | https://www.inaturalist.org/photos/253554124 | https://www.inaturalist.org/observations/147359733
- ref/pics/turtle/i34.jpg | iNaturalist photo 62543 | CC-BY | (c) Kyle Van Houtan, some rights reserved (CC BY) | https://www.inaturalist.org/photos/62543 | https://www.inaturalist.org/observations/37266
- ref/pics/turtle/i41.jpg | iNaturalist photo 170478581 | CC-BY | (c) Pauline Walsh Jacobson, some rights reserved (CC BY) | https://www.inaturalist.org/photos/170478581 | https://www.inaturalist.org/observations/102029909
- ref/pics/turtle/i50.jpg | iNaturalist photo 555543059 | CC-BY | (c) Bernard DUPONT, some rights reserved (CC BY) | https://www.inaturalist.org/photos/555543059 | https://www.inaturalist.org/observations/307956914
- ref/pics/turtle/i53.jpg | iNaturalist photo 743404663 | CC-BY | (c) Matteo Bellucci, some rights reserved (CC BY) | https://www.inaturalist.org/photos/743404663 | https://www.inaturalist.org/observations/404787760
- ref/pics/turtle/i54.jpg | iNaturalist photo 743404667 | CC-BY | (c) Matteo Bellucci, some rights reserved (CC BY) | https://www.inaturalist.org/photos/743404667 | https://www.inaturalist.org/observations/404787760
- ref/pics/turtle/i55.jpg | iNaturalist photo 743404677 | CC-BY | (c) Matteo Bellucci, some rights reserved (CC BY) | https://www.inaturalist.org/photos/743404677 | https://www.inaturalist.org/observations/404787760
- ref/pics/turtle/i58.jpg | iNaturalist photo 556409180 | CC-BY | (c) Bernard DUPONT, some rights reserved (CC BY) | https://www.inaturalist.org/photos/556409180 | https://www.inaturalist.org/observations/308408322
- ref/pics/turtle/i59.jpg | iNaturalist photo 556409400 | CC-BY | (c) Bernard DUPONT, some rights reserved (CC BY) | https://www.inaturalist.org/photos/556409400 | https://www.inaturalist.org/observations/308408322
- ref/pics/eagleray/i0.jpg | iNaturalist photo 237046382 | CC-BY | (c) B Jaeger-Stanley, some rights reserved (CC BY) | https://www.inaturalist.org/photos/237046382 | https://www.inaturalist.org/observations/138663610
- ref/pics/eagleray/i1.jpg | iNaturalist photo 237046402 | CC-BY | (c) B Jaeger-Stanley, some rights reserved (CC BY) | https://www.inaturalist.org/photos/237046402 | https://www.inaturalist.org/observations/138663610
- ref/pics/eagleray/i4.jpg | iNaturalist photo 19065347 | CC-BY-SA | (c) Ewout Knoester, some rights reserved (CC BY-SA) | https://www.inaturalist.org/photos/19065347 | https://www.inaturalist.org/observations/13088235
- ref/pics/eagleray/i5.jpg | iNaturalist photo 610111004 | CC0 | no rights reserved | https://www.inaturalist.org/photos/610111004 | https://www.inaturalist.org/observations/335803913
- ref/pics/eagleray/i6.jpg | iNaturalist photo 610111011 | CC0 | no rights reserved | https://www.inaturalist.org/photos/610111011 | https://www.inaturalist.org/observations/335803913
- ref/pics/eagleray/i8.jpg | iNaturalist photo 644468319 | CC0 | no rights reserved | https://www.inaturalist.org/photos/644468319 | https://www.inaturalist.org/observations/353191341
- ref/pics/eagleray/i12.jpg | iNaturalist photo 600768262 | CC-BY | (c) Chris Kirby-Lambert, some rights reserved (CC BY) | https://www.inaturalist.org/photos/600768262 | https://www.inaturalist.org/observations/331199699
- ref/pics/eagleray/i13.jpg | iNaturalist photo 756482056 | CC-BY | (c) Dan Vickers, some rights reserved (CC BY) | https://www.inaturalist.org/photos/756482056 | https://www.inaturalist.org/observations/411236348
- ref/pics/eagleray/i17.jpg | iNaturalist photo 242552939 | CC-BY | (c) shahar chaikin, some rights reserved (CC BY) | https://www.inaturalist.org/photos/242552939 | https://www.inaturalist.org/observations/141564464
- ref/pics/eagleray/i24.jpg | iNaturalist photo 381702821 | CC-BY | (c) Debra Baker, some rights reserved (CC BY) | https://www.inaturalist.org/photos/381702821 | https://www.inaturalist.org/observations/215869471
- ref/pics/eagleray/i43.jpg | iNaturalist photo 647869119 | CC-BY-SA | (c) Ewout Knoester, some rights reserved (CC BY-SA) | https://www.inaturalist.org/photos/647869119 | https://www.inaturalist.org/observations/355509268
- ref/pics/eagleray/i57.jpg | iNaturalist photo 706934288 | CC0 | no rights reserved | https://www.inaturalist.org/photos/706934288 | https://www.inaturalist.org/observations/386118577
- ref/pics/eagleray/i58.jpg | iNaturalist photo 706934442 | CC0 | no rights reserved | https://www.inaturalist.org/photos/706934442 | https://www.inaturalist.org/observations/386118577
- ref/pics/cuttle/i0.jpg | iNaturalist photo 331415696 | CC-BY | (c) Pauline Walsh Jacobson, some rights reserved (CC BY) | https://www.inaturalist.org/photos/331415696 | https://www.inaturalist.org/observations/189223083
- ref/pics/cuttle/i11.jpg | iNaturalist photo 333535788 | CC-BY-SA | (c) Georgina Jones, some rights reserved (CC BY-SA) | https://www.inaturalist.org/photos/333535788 | https://www.inaturalist.org/observations/190286890
- ref/pics/cuttle/i14.jpg | iNaturalist photo 333535790 | CC-BY-SA | (c) Georgina Jones, some rights reserved (CC BY-SA) | https://www.inaturalist.org/photos/333535790 | https://www.inaturalist.org/observations/190286890
- ref/pics/cuttle/i15.jpg | iNaturalist photo 2683335 | CC-BY | (c) Bart, some rights reserved (CC BY) | https://www.inaturalist.org/photos/2683335 | https://www.inaturalist.org/observations/2405274
- ref/pics/cuttle/i38.jpg | iNaturalist photo 228516244 | CC-BY | (c) desertnaturalist, some rights reserved (CC BY) | https://www.inaturalist.org/photos/228516244 | https://www.inaturalist.org/observations/134098637
- ref/pics/cuttle/i39.jpg | iNaturalist photo 400094805 | CC-BY | (c) portioid, some rights reserved (CC BY) | https://www.inaturalist.org/photos/400094805 | https://www.inaturalist.org/observations/225650104
- ref/pics/cuttle/i40.jpg | iNaturalist photo 400094797 | CC-BY | (c) portioid, some rights reserved (CC BY) | https://www.inaturalist.org/photos/400094797 | https://www.inaturalist.org/observations/225650104
- ref/pics/cuttle/i43.jpg | iNaturalist photo 400094825 | CC-BY | (c) portioid, some rights reserved (CC BY) | https://www.inaturalist.org/photos/400094825 | https://www.inaturalist.org/observations/225650104
- ref/pics/cuttle/i44.jpg | iNaturalist photo 400094832 | CC-BY | (c) portioid, some rights reserved (CC BY) | https://www.inaturalist.org/photos/400094832 | https://www.inaturalist.org/observations/225650104
- ref/pics/cuttle/i45.jpg | iNaturalist photo 400094844 | CC-BY | (c) portioid, some rights reserved (CC BY) | https://www.inaturalist.org/photos/400094844 | https://www.inaturalist.org/observations/225650104
- ref/pics/cuttle/i46.jpg | iNaturalist photo 400094849 | CC-BY | (c) portioid, some rights reserved (CC BY) | https://www.inaturalist.org/photos/400094849 | https://www.inaturalist.org/observations/225650104
- ref/pics/cuttle/i51.jpg | iNaturalist photo 331675490 | CC-BY | (c) Pauline Walsh Jacobson, some rights reserved (CC BY) | https://www.inaturalist.org/photos/331675490 | https://www.inaturalist.org/observations/189349300
- ref/pics/cuttle/i54.jpg | iNaturalist photo 705280575 | CC0 | no rights reserved | https://www.inaturalist.org/photos/705280575 | https://www.inaturalist.org/observations/385251538
- motion/clips/turtle_a.webm: Wikimedia Commons, Kora27, CC BY-SA 4.0, "Meeresschildkröte (Eretmochelys imbricata) DSCF2364"
- motion/clips/turtle_b.webm: Wikimedia Commons, Kora27, CC BY-SA 4.0, "(Eretmochelys imbricata). DSCF7207"
- motion/clips/turtle_c.webm: Wikimedia Commons, Antarctic-adventurer, CC BY-SA 4.0, "Hawksbill Turtle on the GBR"
- motion/clips/turtle_d.webm: Wikimedia Commons, Kora27, CC BY-SA 4.0, "(Eretmochelys imbricata). DSCF3104"
- motion/clips/ray_a.webm: Wikimedia Commons, Amelia Ritger, CC BY 3.0, "Spotted eagle ray (Aetobatus narinari) in the Caribbean"
- motion/clips/ray_b.webm: Wikimedia Commons, Kora27, CC BY-SA 4.0, "Spotted Eagle Ray DSCF7766"
- motion/clips/ray_c.webm: Wikimedia Commons, Masahiko Ohkubo (flickr mah_japan), CC BY 2.0, "Spotted eagle rays swimming by"
- motion/clips/ray_d.webm: Wikimedia Commons, Kora27, CC BY-SA 4.0, "Spotted Eagle Ray DSCF2039"
- motion/clips/cuttle_a.webm: Wikimedia Commons, Sgerbic, CC BY-SA 4.0, "Common Cuttlefish"
- motion/clips/cuttle_b.webm: Wikimedia Commons, southoz, CC BY 2.0, "Giant cuttlefish (Sepia apama)"
- motion/clips/cuttle_c.webm: Wikimedia Commons, John Turnbull, CC BY-SA 2.0, "Red cuttle hunting"
- motion/clips/cuttle_d.webm: Wikimedia Commons, MartinThoma, CC0, "Sealife-Munich-Ascarosepion-pfefferi"
- motion/clips/octo_a.webm: Wikimedia Commons, Kora27, CC BY-SA 4.0, "Krake (Octopus vulgaris) im Roten Meer. Ägypten. Осьминог в Красном море DSCF1592"
- motion/clips/octo_b.webm: Wikimedia Commons, Kora27, CC BY-SA 4.0, "Krake (Octopus vulgaris) im Roten Meer. Ägypten. Осьминог в Красном море DSCF1708"
- motion/clips/octo_c.webm: Wikimedia Commons, Kora27, CC BY-SA 4.0, "Krake (Octopus vulgaris) im Roten Meer. Ägypten. Осьминог в Красном море DSCF1712"
- motion/clips/octo_d.webm: Wikimedia Commons, Kora27, CC BY-SA 4.0, "Krake (Octopus vulgaris) im Roten Meer. Ägypten. Осьминог в Красном море DSCF1713"
- motion/clips/octo_e.webm: Wikimedia Commons, Ericsfr, CC BY-SA 4.0, "Octopus Vulgaris - Poulpe commun"
- motion/clips/octo_f.webm: Wikimedia Commons, TropicLens, CC BY-SA 4.0, "Atlantic White-Spotted Octopus (Pinnoctopus macropus) - November 2026"
- ref/pics/octopus/live/i0.jpg: iNaturalist photo 260686058, cc-by, (c) Rohan Arthur, some rights reserved (CC BY)
- ref/pics/octopus/live/i60.jpg: iNaturalist photo 99606457, cc-by, (c) Dan Schofield, some rights reserved (CC BY)
- ref/pics/octopus/live/i19.jpg: iNaturalist photo 295792865, cc-by, (c) Julien Renoult, some rights reserved (CC BY)
- ref/pics/octopus/live/i64.jpg: iNaturalist photo 59050175, cc-by, (c) Tom Heijnen, some rights reserved (CC BY)
- ref/pics/octopus/live/i63.jpg: iNaturalist photo 59050170, cc-by, (c) Tom Heijnen, some rights reserved (CC BY)
- ref/pics/octopus/live/i67.jpg: iNaturalist photo 158820477, cc-by, (c) Bernard DUPONT, some rights reserved (CC BY)
- ref/pics/octopus/live/i7.jpg: iNaturalist photo 255191053, cc-by, (c) cello caruso-turiello, some rights reserved (CC BY)
- ref/pics/octopus/live/i39.jpg: iNaturalist photo 352991442, cc-by, (c) cello caruso-turiello, some rights reserved (CC BY)
- ref/pics/octopus/live/i69.jpg: iNaturalist photo 225054165, cc-by, (c) Daniel Benák, some rights reserved (CC BY)
- ref/pics/octopus/live/i78.jpg: iNaturalist photo 575424737, cc-by, (c) Daniel Eisenhauer, some rights reserved (CC BY)
- ref/pics/octopus/live/i20.jpg: iNaturalist photo 295792841, cc-by, (c) Julien Renoult, some rights reserved (CC BY)
- ref/pics/octopus/live/i3.jpg: iNaturalist photo 345996879, cc-by, (c) Tom Heijnen, some rights reserved (CC BY)
- motion/clips/octo_g.webm: Wikimedia Commons, prilfish (Silke Baron), CC BY 2.0, "Octopus.ogv"
- motion/clips/octo_h.webm: Wikimedia Commons, Caldwell R, Ross R, Rodaniche A, Huffard C, CC BY 4.0, "Behavior-and-Body-Patterns-of-the-Larger-Pacific-Striped-Octopus-pone.0134152.s004.ogv"
- motion/clips/octo_i.webm: Wikimedia Commons, Zelman I, Titon M, Yekutieli Y, Hanassy S, Hochner B, Flash T, CC BY 3.0, "Kinematic-decomposition-and-classification-of-octopus-arm-movements-Movie3.ogv"
- motion/clips/octo_j.webm: Wikimedia Commons, Zelman I, Titon M, Yekutieli Y, Hanassy S, Hochner B, Flash T, CC BY 3.0, "Kinematic-decomposition-and-classification-of-octopus-arm-movements-Movie4.ogv"
- motion/clips/octo_k.webm: Wikimedia Commons, Caldwell R, Ross R, Rodaniche A, Huffard C, CC BY 4.0, "Behavior-and-Body-Patterns-of-the-Larger-Pacific-Striped-Octopus-pone.0134152.s003.ogv"
- motion/clips/octo_l.webm: Wikimedia Commons, MartinThoma, CC0, "Sealife-Munich-Octopus-2.ogv"
- motion/clips/octo_m.webm: Wikimedia Commons, MartinThoma, CC0, "Sealife-Munich-Octopus.ogv"
- motion/clips/octo_n.webm: Wikimedia Commons, , CC BY-SA 3.0, "Moving Octopus Vulgaris 2005-01-14.ogv"
- motion/clips/octo_o.webm: Wikimedia Commons, John, CC BY 3.0, "Giant Pacific Octopus in Washington.webm"

### Octopus crawl measurements

Guy Levy, Tamar Flash and Binyamin Hochner, [Arm Coordination in Octopus Crawling Involves Unique Motor Control Strategies](https://doi.org/10.1016/j.cub.2015.02.064), Current Biology (2015), [Movie S2](https://ars.els-cdn.com/content/image/1-s2.0-S0960982215002663-mmc3.mp4). Reference only. The publisher's film and stills are not distributed here.

`tools/track_octo.py` measures the body markers and tracks eight manually traced arms between seven poses in frames 0–90. The camera looks through the floor. The projected paths are adapted to the day octopus model. Hidden parts, height and contact are inferred. Frames 91–154 are an original return stroke with staggered releases. `src/octoTrack.js` contains only numerical paths made for this project.

### Octopus propulsion

The Asset Viewer uses the shortening, anchoring and pushing sequence described by Levy, Flash and Hochner (2015, above) and Scott L. Hooper, [Octopus Movement: Push Right, Go Left](https://doi.org/10.1016/j.cub.2015.02.066). See also [Yekutieli et al. on arm mechanics during reaching](https://pubmed.ncbi.nlm.nih.gov/15829594/). The floor contacts, bends, forces, timing and water resistance in `src/octoPush.js` are simplified for this model. No film frames or external artwork are included.

For the continuous crawl, we compared changes in speed and facing in [Movie S1](https://ars.els-cdn.com/content/image/1-s2.0-S0960982215002663-mmc2.mp4) and Movie S2. The first arm curves are estimated from S2. [Silke Baron's Red Sea footage](https://commons.wikimedia.org/wiki/File:Octopus.ogv) guided the grouping of the trailing arms. The [3D pearl octopus study](https://doi.org/10.1038/s41586-025-09379-z) helped locate the bend beside a grip. These species and settings differ. We did not copy stroke timings across species.

## Twelve more fish (2026-12-31)
Reference photos given to the free Gemini in Chrome; shapes and skins were made from the pictures it returned.
- batfish/i39.jpg | iNaturalist photo 333085771 | CC-BY | (c) portioid, some rights reserved (CC BY) | https://www.inaturalist.org/photos/333085771 | https://www.inaturalist.org/observations/190054439
- batfish/i44.jpg | iNaturalist photo 333085726 | CC-BY | (c) portioid, some rights reserved (CC BY) | https://www.inaturalist.org/photos/333085726 | https://www.inaturalist.org/observations/190054439
- birdwrasse/i39.jpg | iNaturalist photo 33044918 | CC-BY | (c) Roger Rittmaster, some rights reserved (CC BY) | https://www.inaturalist.org/photos/33044918 | https://www.inaturalist.org/observations/21364089
- birdwrasse/i8.jpg | iNaturalist photo 435086629 | CC-BY | (c) Alison Copeland, some rights reserved (CC BY) | https://www.inaturalist.org/photos/435086629 | https://www.inaturalist.org/observations/243953708
- chromis/i15.jpg | iNaturalist photo 338080671 | CC0 | no rights reserved | https://www.inaturalist.org/photos/338080671 | https://www.inaturalist.org/observations/192568015
- chromis/i32.jpg | iNaturalist photo 754244508 | CC-BY | (c) Christopher Martin, some rights reserved (CC BY) | https://www.inaturalist.org/photos/754244508 | https://www.inaturalist.org/observations/410139206
- coris/i28.jpg | iNaturalist photo 351254430 | CC-BY | (c) Don Loarie, some rights reserved (CC BY) | https://www.inaturalist.org/photos/351254430 | https://www.inaturalist.org/observations/199200239
- coris/i41.jpg | iNaturalist photo 40686219 | CC-BY | (c) desertnaturalist, some rights reserved (CC BY) | https://www.inaturalist.org/photos/40686219 | https://www.inaturalist.org/observations/26214912
- kasmira/i10.jpg | iNaturalist photo 19552626 | CC-BY-SA | (c) Ewout Knoester, some rights reserved (CC BY-SA) | https://www.inaturalist.org/photos/19552626 | https://www.inaturalist.org/observations/13344886
- kasmira/i64.jpg | iNaturalist photo 12786876 | CC-BY | (c) Robert Taylor, some rights reserved (CC BY) | https://www.inaturalist.org/photos/12786876 | https://www.inaturalist.org/observations/9412947
- napoleon/i0.jpg | iNaturalist photo 294332977 | CC-BY | (c) Sockrosma, some rights reserved (CC BY) | https://www.inaturalist.org/photos/294332977 | https://www.inaturalist.org/observations/169753605
- napoleon/i32.jpg | iNaturalist photo 723971339 | CC-BY | (c) Tom Fletcher, some rights reserved (CC BY) | https://www.inaturalist.org/photos/723971339 | https://www.inaturalist.org/observations/394874548
- naso/i13.jpg | iNaturalist photo 501753072 | CC-BY | (c) Thomas Irvine, some rights reserved (CC BY) | https://www.inaturalist.org/photos/501753072 | https://www.inaturalist.org/observations/279415061
- naso/i15.jpg | iNaturalist photo 458761411 | CC-BY | (c) cello caruso-turiello, some rights reserved (CC BY) | https://www.inaturalist.org/photos/458761411 | https://www.inaturalist.org/observations/255938844
- puffer/i35.jpg | iNaturalist photo 452062151 | CC-BY-SA | (c) Micha Baum, some rights reserved (CC BY-SA) | https://www.inaturalist.org/photos/452062151 | https://www.inaturalist.org/observations/252524913
- puffer/i71.jpg | iNaturalist photo 43199657 | CC-BY | (c) Dan Schofield, some rights reserved (CC BY) | https://www.inaturalist.org/photos/43199657 | https://www.inaturalist.org/observations/27743814
- sailfin/i5.jpg | iNaturalist photo 151428942 | CC0 | no rights reserved | https://www.inaturalist.org/photos/151428942 | https://www.inaturalist.org/observations/91535346
- sailfin/i51.jpg | iNaturalist photo 502297365 | CC-BY | (c) Attila Oláh, some rights reserved (CC BY) | https://www.inaturalist.org/photos/502297365 | https://www.inaturalist.org/observations/279709472
- squirrel/i0.jpg | iNaturalist photo 420397421 | CC0 | no rights reserved | https://www.inaturalist.org/photos/420397421 | https://www.inaturalist.org/observations/236312056
- squirrel/i50.jpg | iNaturalist photo 244187797 | CC0 | no rights reserved | https://www.inaturalist.org/photos/244187797 | https://www.inaturalist.org/observations/142433411
- trevally/i18.jpg | iNaturalist photo 33539669 | CC-BY | (c) Roger Rittmaster, some rights reserved (CC BY) | https://www.inaturalist.org/photos/33539669 | https://www.inaturalist.org/observations/21662572
- trevally/i3.jpg | iNaturalist photo 755342103 | CC-BY | (c) Robin White, some rights reserved (CC BY) | https://www.inaturalist.org/photos/755342103 | https://www.inaturalist.org/observations/410672894
- undulate/i10.jpg | iNaturalist photo 296001510 | CC-BY | (c) Storm Martin, some rights reserved (CC BY) | https://www.inaturalist.org/photos/296001510 | https://www.inaturalist.org/observations/170656718
- undulate/i27.jpg | iNaturalist photo 245353614 | CC-BY | (c) Juraj Ahel, some rights reserved (CC BY) | https://www.inaturalist.org/photos/245353614 | https://www.inaturalist.org/observations/143089621
