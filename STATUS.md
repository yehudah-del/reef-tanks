# Status (rewrite in place; this is not a diary)

## Now
- Day octopus in Assets only. Same .48 crawl rate and swim timing. Shoulders bend through a wider web. The mantle yields with the push and turn. Arms release unevenly, fold their tips and follow each jet with a delay. The fan opens around the moving head before settling over a fixed patch of sand. The landing colour fades more gently. Awaiting the owner's verdict. No tank or camera changes.
- Review big.html?kind=octo&orbit=1&swim=1 for early takeoff. The regular card starts with 11 seconds of crawling. Frighten starts a swim from the floor. Keep &oneArm=1, &capture=film and &capture=0 for separate studies.
- Run node tools/check_octo.mjs and node tools/check_octo_contacts.mjs for crawling. Add --swim to the second command. In 80 seconds, four landings, no measured slide or deep overlap in the sampled curves. Largest length change over 20 frames at 30 Hz during opening was 9.9 cm (previously about 25 cm). This is a regression check, not a biological limit. Leave smoothing inside the web on the floor. Smoothing through the outer bends caused intersections on the long crawl.
- Compared side, overhead and front sequences against Baron (47–53 s for launch and glide) and Levy et al. S1/S2 for crawling. Inspect the fan and the return to crawling against fixed sand marks. The checks sample curves, not every skin triangle. No physical iPhone test.
- Local checks passed for the octopus card on desktop and simulated phone, the alternate studies and Frighten. Full local page checks passed before the new corals landed. For the viewer, no added triangles or draw calls. In a same-session CPU comparison the swim step averaged about 0.85 ms against 0.83 ms before (software browser timings do not predict phone frame rates).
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
