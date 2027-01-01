# Status (rewrite in place; this is not a diary)

## Now
- Day octopus in Assets only. Owner saw disjointed parts and merging in 3e32db8. Reproduced on the near side about 16 seconds into the early swim study. A whole arm came through the mantle. Tight curls also doubled through themselves and the skin flipped near the head. Now the mantle rests on the arms below it, with the head, funnel and web lifting together. The skin follows each bend with limited roll. Tight folds resist compression and the undersides have more shade. Keep crawl rate .48 and the existing swim timing. No tank or camera changes. Awaiting the owner's verdict.
- Review big.html?kind=octo&orbit=1&swim=1 for early takeoff. Watch the side and overhead views through 20 seconds, especially the turn at 13–18 seconds. The regular card starts with 11 seconds of crawling. Frighten starts a swim from the floor. Keep &oneArm=1, &capture=film and &capture=0 for separate studies.
- Run node tools/check_octo.mjs and node tools/check_octo_contacts.mjs for crawling. Add --swim to the second command. In the 60-second crawl and 80-second swim runs there were no measured reversals at the first two bends, deep folds, deep inter-arm overlaps or incursions into the measured mantle section. All four landings held the sampled points still. Largest arm length change over 20 frames at 30 Hz while opening was 10.3 cm, previously about 25 cm. These checks use curves and a mantle cross section. They cannot rule out all skin intersections.
- Compare with Baron at 47–53 seconds for launch and glide and Levy et al. S1/S2 for the crawl. Watch the actual arm edges and sucker rows in motion. The arms can still bunch tightly and the fan looks somewhat regular from above. No physical iPhone test.
- The octopus checks, desktop and simulated phone card, alternate study modes and Frighten passed. No extra draws or triangles. The full local page suite ran on the preceding revision.
- 2027-01-01: five new corals in both tanks, approved by the owner: elkhorn (src/elk6.js), staghorn on one shared base, finger, table, honeycomb domes (models/coral/*6*.glb; the Wreck stands them with src/six.js). ?six=0&elk6=0 shows the old ones. The anemone and the pale bush are still the old ones.
- 2026-12-30: first plain-HTML copy of all three pages, the same versions the owner was using that day. All three open without errors at computer and phone size (simulated phone, not a real iPhone).
- The owner's earlier private pages are separate copies. Changes here do not reach them.

## Next jobs
None ordered yet: ask the owner what comes first. When jobs are agreed, list them here as `- [ ]`, first job on top.

## Ideas (only when the owner asks)
- Day octopus stays out of the tanks until approved. Review at big.html?kind=octo&orbit=1 or the Day octopus card. Reference film https://commons.wikimedia.org/wiki/File:Octopus.ogv (Silke Baron, CC BY 2.0), 24–47 s.
- **Weakest corals in Reef 2:** finger coral (plain brown), staghorn (stubby), green carpet anemone (flat in the opening view).
- **Weakest fish:** blue tang, humbug.

## Known faults
- Some fish swim tilted near their limit too often: French angelfish, clownfish, clown trigger, longnose, queen trigger.
- The longnose butterflyfish has no belly fins; it needs a photo that shows them.
- Soft corals in the Wreck look leafy from closer than about 1 m.

## Log (last five changes)
- 2027-01-01: forty more fish in both tanks and Assets (data in `src/forty.js`; photo skins, prism scales, moving mouths and eyes, motion measured from film). Computers show all of them and hold 60; phones hold 32 of the late kinds at once and swap one every 30 s out of sight (`src/latefish.js`, `?rota=0` = all, `?rotasec=`). Fish names on mouse hover (`src/hovername.js`). Reef 2: the coral rubble is gone (`?rubble=1` = old). Phone fish skins: black specks at fin edges fixed. Checked: all pages pc + phone, speed old vs new, fish against rock and timber. Not tried on a real iPhone.
- 2026-12-31: light matched to the reference video in both tanks (bluer, brighter water; softer shadows; open shade in the hold); sand slits fixed (buildFloor in src/world.js: border points of fine tiles lie on the coarse line); far reefs at 10-12 m (PULL in src/farreef.js); stray groups live near the reef (siteOf in src/lives.js); Wreck counts evened out, sharks on a tighter loop; camera keeps the reef behind the fish and calls kinds not seen for 65 s (late in src/calmcam.js); computers load fish skins at half size, the full one only close up. Awaiting the owner's verdict.
- 2026-12-31: Explore: rock (Room 2) and ship + its coral (Wreck) are solid; the camera is a 4 cm ball sliding along the drawn triangles (src/solid.js), it backs out by itself when wedged; corals in Room 2 are still swum through. Fish light softened: bellies 0.12 -> 0.6, back 1.25 -> 1.1, rim 0.95 -> 0.6, plus a little light from the sand under the belly (uDrama, TOPB in src/water.js; src/school.js). The school also got the front light the other fish have (uSchFill).
- 2026-12-31: twelve more fish in both tanks, Assets and their own page tank12.html (data in src/twelve.js); Picasso triggerfish eyes and skin cleaned; tiger cowrie and auger repainted; fish shapes take less memory (src/slim.js). src/fishpack.js is only for the claude.ai pages and stays off here. Turtle and octopus untouched. Awaiting the owner's verdict.
- 2026-12-31: turtle: the neck cracked open on the downstroke. In GL.turtle (src/bigs.js) neck, shoulder skin and arms now share one bend weight taken from the resting position; never give them separate ones. The blade starts on a smooth curve behind the elbow. Awaiting the owner's verdict.
