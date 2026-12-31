# Status (rewrite in place; this is not a diary)

## Now
- Day octopus, Asset Viewer only. The owner rejected the film replay because the body moved independently of the grip. The default now runs a continuous arm simulation. See src/octoPush.js. Select a working arm, shorten the thick section, attach three patches to the floor, extend against the grip, then peel and relax. Free arms reach and curl separately. Frighten hands back to swimming. Camera and both tanks unchanged. Awaiting the owner's verdict.
- Compare big.html?kind=octo&orbit=1 with &oneArm=1 for a single pushing arm or &capture=film for the previous replay. Grip, timing, height, bend, turn and drag are approximations. The trailing arms still fan out more than in some of the underside footage.
- All six checks passed with the Day octopus selected in Assets. Reviewed all screenshots. The viewer controls can cover arm tips at the starting angle. Used local copies of the same three.js version for the test browser.
- Run node tools/check_octo.mjs. A single stroke moved the body 8.7 cm with contact and 0 without it. The 60-second runs at 25, 30 and 60 Hz agreed. Inspected rendered frames and compared half-second intervals with Movie S2. Verified ground contact and the switch to lift. The motion and arm calculations used about 0.77 ms versus 0.43 ms for replay in one loaded local run. Same geometry and shaders. No physical iPhone or P620 test.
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
- 2026-12-30: shelved the arm-driven trial after review.
- 2026-12-30: copy made; guide, taste rules and page check added.
