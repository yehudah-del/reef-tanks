# Status (rewrite in place; this is not a diary)

## Now
- Day octopus stays in Assets only until the owner approves it. The body used to travel while the arm bases kept a rigid spacing. A contraction, push or crossing now deforms the shared web and its neighbours. Weight shifts toward the grip and then over it. The head, eyes, funnel and mantle follow, with clearance measured under the displaced belly. Preserve crawl rate .48 and the existing swim timing.
- The web opens when braking. The approach turn changes the leading arms and the actual landing footprint. A jet straightens the trailing arms in sequence. The pale phase is less abrupt. The sucker rows use the previous orientation near the sand. This stops a bright rolling twist that used to run down a stationary arm at 9–10 seconds. Keep the crawl grips fixed and let the approaching pad yield to an occupied strip. Check the second return to crawling around 37 seconds in the early swim study, where arms 5 and 6 had intersected. Check loose tips at 60 Hz as they settle after crossing.
- Review big.html?kind=octo&orbit=1&swim=1 from the side, front and above. Watch the turn 13–18 seconds in. The regular card starts with 11 seconds of crawling. Frighten starts a swim from the floor. Keep &oneArm=1, &capture=film and &capture=0. Compare with Baron at 47–53 seconds for launch and glide and Levy et al. S1/S2 for the crawl.
- Run node tools/check_octo.mjs and node tools/check_octo_contacts.mjs. Add --swim to the second command. In the 60-second crawl and 80-second swim runs, no measured deep overlaps, folds, penetration of the sampled belly section or root flips. Four landings with no measured sideways slip. Largest change in arm length during opening over 20 frames at 30 Hz was 9.94 cm. The new checks measure horizontal weight transfer during pushes and variation of the eight footprints in body coordinates. These checks use curves and a mantle section, so they cannot exclude all skin intersections.
- The local page suite passed on desktop and simulated phone. Checked the octopus card, study modes and Frighten. No extra draws or triangles. In an alternating local timing run, the median simulation step rose about 0.07 ms each for crawling and swimming. No physical iPhone test. The front pair still form a fairly regular arch in the first descent. Arms can still bunch tightly during a turn. Awaiting the owner's visual verdict.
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
