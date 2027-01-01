# Status (rewrite in place; this is not a diary)

## Now
- Day octopus in Assets only. When an arm passes underneath, the upper arm now bends across several sections and settles after it passes. Grips remain planted. Leave room under descending grips. No tank or camera edits. Awaiting the owner's verdict.
- Review big.html?kind=octo&orbit=1. Watch from the side around 6 and 8 seconds, then check the crowded turn around 44 seconds. Frighten exits the crawl. The earlier &capture=film replay is separate.
- Run node tools/check_octo.mjs for grip spacing and movement. Run node tools/check_octo_contacts.mjs with Playwright for recoil, colour, crossings and loose sections rising and settling in the viewer. The tests sample curves and widths. They cannot guarantee separation of every skin triangle or judge how natural the movement looks.
- Compared with the underside film from Levy et al. in motion. Checked one minute of arm paths at 24, 30 and 60 Hz. No deep overlaps by the sampled test in those runs. The full site check passed both tanks at computer and phone size and stalled on a separate coral card. Same model and textures. No physical iPhone or Quadro P620 test.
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
