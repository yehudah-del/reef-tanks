# Status (rewrite in place; this is not a diary)

## Now
- Day octopus stays in Assets only. The owner rejected ccca613 across the whole sequence. The extra shift on top of a push made the head lurch. Removed the second thrust. The head follows the grip simulation and drag retards the mantle. The first bends now wrap around an oral disc, the mantle flattens against support and the underside yields before the mass above it moves. Keep crawl rate .48.
- In flight the horizontal impulse of each jet carries through the refill under drag. Each free span keeps its own direction and angular velocity. Curvature, previous orientation and transverse water drag determine the next bend. The launch and landing still have timed muscle targets. The front arms have different degrees of curl on approach. After touchdown, limit the first big changes of gaze so arms have time to pass under the body. Total swim duration retained.
- Review big.html?kind=octo&orbit=1&swim=1 from the front, side and above. The card without swim starts with 11 seconds of crawling. Frighten starts a swim from the floor. Keep &oneArm=1, &capture=film and &capture=0. Compare with Baron at 47–53 seconds for launch and glide and Levy et al. S1/S2 for the crawl. Sampled frames are useful for debugging, but cannot establish that the motion feels right in real time.
- Run node tools/check_octo.mjs and node tools/check_octo_contacts.mjs. Add --swim to the second command. At 30 Hz, the path of the centre of the head before early launch fell from about 5 cm to 1.23 cm. In the 60-second crawl and 80-second swim runs there were no measured deep overlaps, folded arms, upward gripping suckers or penetration of the sampled belly section. Four landings with zero measured sideways slip at sampled points. Largest change in arm length while opening was 9.93 cm over 20 frames. These checks use curves and one mantle section. Never infer complete skin clearance or realism from them.
- Timed alternating simulation steps against ccca613. Median change about +.005 ms crawling and +.043 ms swimming. No extra draws or triangles. Checked desktop and emulated phone, not a physical iPhone. Watch the regularity of the opening fan and how tightly the arms bunch during the turn at 13–18 seconds. The owner's verdict on this revision is outstanding.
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
