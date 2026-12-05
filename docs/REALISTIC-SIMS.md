# Realistic simulation style (owner approved 2026-12-05, sample: `c10-glass-slab` in class10-new.js)

Goal: each 2D simulation looks like the real lab bench or real object, not a flat diagram, while every number still comes from the model.

1. Real setting: draw the place the experiment happens (drawing board + pinned white paper for ray optics, wooden lab table for circuits/chemistry, soil/sky for ecology, microscope view for cells). Gradients for wood/metal/glass, soft shadows (`shadowBlur` 8-14, offset 3-6), one highlight stroke on glass/metal.
2. Real objects: glass with a faint green tint and edge, metal with a light-to-dark gradient, wires with insulation colour and copper ends, liquids with a meniscus line, flames with a flickering gradient (use `t`).
3. Motion that teaches: something moves with `t` and the physics (light pulses at speed c/n, electrons drifting at a speed tied to the current, bubbles at a rate tied to the reaction rate). Keep it calm, no flashing.
4. Labels: plain `fillText` (system-ui, 600-700 weight, 12-14 px) in dark ink on light backgrounds; never the dark-outlined `tag()` on a light paper. No label may overlap a line, a pin or another label (check at the slider ends too).
5. Keep the logical 960 x 505 stage; draw inside x 20-670 (the measurement panel is at x >= 689); at the default zoom only about y 75-420 is visible, so keep every label and key object there.
6. Do not change `metrics`, `controls`, ids, titles or lesson text unless a number is wrong; only `draw`.
7. Check every changed sim with a screenshot at the slider minimum, default and maximum (script: `/tmp/wi/shot.js <id> <png>`), and look at it.
8. Speed: no per-frame allocation of big gradients inside loops over many items; draw at most a few hundred paths per frame.

## Handles: direct manipulation on the canvas (written once in `app.js`)
1. A sim declares plain data `handles:[{key:'la',axis:'x'|'y',dir:1|-1,per:<canvas px per control unit>}]` (`key` = a control key; passes through `labkit.js` like `kidGoal`).
2. Its `draw` calls `window.PhysicaHandle(c,key,x,y,r)` every frame, in the same coordinates it draws in: it draws the hover/drag glow and the pulsing 'Drag me!' hint on the first handle until the first use, and registers the hit circle.
3. Adding a 6th argument `delta` (+1/-1) makes it a tap button (value changes by delta x step); the sim draws the button itself.
4. Pointer events (mouse + touch) change the control by pointer distance x dir / per, snapped to min/max/step, and update the slider; sliders stay the keyboard route. A sim with `handles` ignores empty-stage steering.
5. Sample: `c9-lever` in `class9-new.js`; browser check: `/tmp/wi/kid2.js` pattern (mouse drag, mouse tap, touch tap change the slider).
