---
title: "AI Render Pipeline"
description: "/cad-photoreal-render is my own Claude skill for turning CAD models into photoreal renders."
year: 2026
date: "2026-12"
category: "Rendering"
tags: ["Claude Code", "Blender", "Rhino", "Python", "Rendering", "Procedural Materials"]
scope: "personal"
stage: "skill"
order: 5
cover: "/images/render-pipeline/cover.jpg"
tile: "/images/render-pipeline/tile.jpg"
---

I don’t have access to KeyShot, so I built my own AI rendering pipeline. None of this is image generation: an AI agent works directly within Blender on my existing model, positioning decorations, assigning materials, mapping UVs, finding good camera angles, and then running the render on my laptop. The object in every render is my actual 3D model, not an AI’s idea of one.

<div class="clips run" data-stills data-object="tentacle" data-step="rhino" data-showing="rhino">
<div class="clip-themes" role="radiogroup" aria-label="model going through the pipeline" data-no-click-close>
<label class="clip-theme on"><input type="radio" name="object" value="tentacle" checked><svg class="run-icon" viewBox="0 0 9 9" aria-hidden="true"><path d="M0 0h1v1H0zM4 0h1v1H4zM8 0h1v1H8zM0 1h2v1H0zM3 1h3v1H3zM7 1h2v1H7zM0 2h9v1H0zM1 3h7v1H1zM3 4h3v1H3zM5 5h2v1H5zM6 6h2v1H6zM5 7h2v1H5zM3 8h3v1H3z" /></svg>tentacle</label>
<label class="clip-theme"><input type="radio" name="object" value="pusher"><svg class="run-icon" viewBox="0 0 9 9" aria-hidden="true"><path d="M0 0h9v1H0zM0 1h1v1H0zM4 1h1v1H4zM8 1h1v1H8zM0 2h1v1H0zM3 2h3v1H3zM8 2h1v1H8zM0 3h1v1H0zM4 3h1v1H4zM8 3h1v1H8zM0 4h1v1H0zM4 4h1v1H4zM8 4h1v1H8zM0 5h1v1H0zM8 5h1v1H8zM0 6h1v1H0zM2 6h5v1H2zM8 6h1v1H8zM0 7h1v1H0zM8 7h1v1H8zM0 8h9v1H0z" /></svg>pusher</label>
<label class="clip-theme"><input type="radio" name="object" value="lamp"><svg class="run-icon" viewBox="0 0 9 9" aria-hidden="true"><path d="M2 0h5v1H2zM1 1h2v1H1zM6 1h2v1H6zM1 2h2v1H1zM7 2h1v1H7zM1 3h2v1H1zM7 3h1v1H7zM1 4h3v1H1zM6 4h3v1H6zM1 5h3v1H1zM5 5h4v1H5zM0 6h4v1H0zM5 6h4v1H5zM0 7h5v1H0zM6 7h2v1H6zM1 8h4v1H1z" /></svg>lamp</label>
<label class="clip-theme"><input type="radio" name="object" value="drone"><svg class="run-icon" viewBox="0 0 9 9" aria-hidden="true"><path d="M0 0h3v1H0zM6 0h3v1H6zM0 1h1v1H0zM2 1h1v1H2zM6 1h1v1H6zM8 1h1v1H8zM0 2h9v1H0zM3 3h3v1H3zM3 4h3v1H3zM0 5h9v1H0zM0 6h1v1H0zM2 6h1v1H2zM6 6h1v1H6zM8 6h1v1H8zM0 7h3v1H0zM6 7h3v1H6z" /></svg>drone</label>
</div>
<section class="pin">
<div class="pin-steps">
<div class="pin-step" data-step="rhino">
<h2>Rhino</h2>
<p>It starts as an ordinary Rhino file, where each body is named with its material and grain direction.</p>
<div class="pin-clip" data-no-click-close>
<div class="pin-frame" data-frame>
<img class="near on" loading="lazy" decoding="async" data-step="rhino" data-object="tentacle" src="/images/render-pipeline/tentacle-rhino.webp" alt="The winged tentacle, as a Rhino model in the viewport" />
<img loading="lazy" decoding="async" data-step="rhino" data-object="pusher" src="/images/render-pipeline/pusher-rhino.webp" alt="The button pusher, a small gantry that taps a phone, as a Rhino model in the viewport" />
<img loading="lazy" decoding="async" data-step="rhino" data-object="lamp" src="/images/render-pipeline/lamp-rhino.webp" alt="The lamp, a gourd shape with a globe hanging from it, as a Rhino model in the viewport" />
<img loading="lazy" decoding="async" data-step="rhino" data-object="drone" src="/images/render-pipeline/drone-rhino.webp" alt="The drone, a small body between four ducted rotors, as a Rhino model in the viewport" />
</div>
<div class="pin-bar"><span class="pin-cap">rhino · tentacle</span></div>
</div>
</div>
<div class="pin-step" data-step="names">
<h2>Names</h2>
<p>The names do the work. The skill reads each one, makes that material, and turns the grain to match. So changing what something is made of means retyping its name.</p>
<div class="pin-clip" data-no-click-close>
<div class="pin-frame" data-frame>
<img class="near on" loading="lazy" decoding="async" data-step="names" data-object="tentacle" src="/images/render-pipeline/tentacle-rhino.webp" alt="The same model with its parts named: claw, steel; tendon, red silicone; wing, red polycarbonate; vertebra, porcelain" />
<img loading="lazy" decoding="async" data-step="names" data-object="pusher" src="/images/render-pipeline/pusher-rhino.webp" alt="The same model with its parts named: plunger, steel; panel, acrylic; tip, rubber; phone, glass; bed, walnut, grain y; rail, aluminium; carriage, red anodised; corner block, walnut, grain z" />
<img loading="lazy" decoding="async" data-step="names" data-object="lamp" src="/images/render-pipeline/lamp-rhino.webp" alt="The same model with its parts named: stem, braided cable; globe, opal glass; body, aubergine glazed ceramic" />
<img loading="lazy" decoding="async" data-step="names" data-object="drone" src="/images/render-pipeline/drone-rhino.webp" alt="The same model with its parts named: shell, white abs; duct, red polycarbonate; rotor, white nylon; leg, steel" />
</div>
<div class="pin-bar"><span class="pin-cap">names · tentacle</span></div>
<ol class="tags" data-for-object="tentacle">
<li style="--i:0;--x:31.1;--y:24.7;--ny:24.7"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M3 24.7H31.1" /></svg><i aria-hidden="true"></i><span>claw, steel</span></li>
<li style="--i:1;--x:39.7;--y:53.5;--ny:53.5"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M3 53.5H39.7" /></svg><i aria-hidden="true"></i><span>tendon, <br>red silicone</span></li>
<li class="r" style="--i:2;--x:73.1;--y:14.2;--ny:6.2"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M97 6.2H73.1V14.2" /></svg><i aria-hidden="true"></i><span>wing, <br>red polycarbonate</span></li>
<li class="r" style="--i:3;--x:53.4;--y:38.9;--ny:38.9"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M97 38.9H53.4" /></svg><i aria-hidden="true"></i><span>vertebra, porcelain</span></li>
</ol>
<ol class="tags" data-for-object="pusher" hidden>
<li style="--i:0;--x:48.5;--y:8.4;--ny:8.4"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M3 8.4H48.5" /></svg><i aria-hidden="true"></i><span>plunger, steel</span></li>
<li style="--i:1;--x:37.6;--y:20.6;--ny:20.6"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M3 20.6H37.6" /></svg><i aria-hidden="true"></i><span>panel, acrylic</span></li>
<li style="--i:2;--x:48.5;--y:32.2;--ny:32.2"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M3 32.2H48.5" /></svg><i aria-hidden="true"></i><span>tip, rubber</span></li>
<li style="--i:3;--x:46.4;--y:41.6;--ny:41.6"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M3 41.6H46.4" /></svg><i aria-hidden="true"></i><span>phone, glass</span></li>
<li style="--i:4;--x:41.2;--y:48.9;--ny:60.5"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M3 60.5H41.2V48.9" /></svg><i aria-hidden="true"></i><span>bed, walnut, grain y</span></li>
<li class="r" style="--i:5;--x:60.9;--y:14.1;--ny:6"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M97 6H60.9V14.1" /></svg><i aria-hidden="true"></i><span>rail, aluminium</span></li>
<li class="r" style="--i:6;--x:73.2;--y:23.6;--ny:23.6"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M97 23.6H73.2" /></svg><i aria-hidden="true"></i><span>carriage, <br>red anodised</span></li>
<li class="r" style="--i:7;--x:75.9;--y:40.3;--ny:40.3"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M97 40.3H75.9" /></svg><i aria-hidden="true"></i><span>corner block, <br>walnut, grain z</span></li>
</ol>
<ol class="tags" data-for-object="lamp" hidden>
<li style="--i:0;--x:42.7;--y:36;--ny:36"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M3 36H42.7" /></svg><i aria-hidden="true"></i><span>stem, braided cable</span></li>
<li style="--i:1;--x:37.6;--y:50;--ny:50"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M3 50H37.6" /></svg><i aria-hidden="true"></i><span>globe, opal glass</span></li>
<li class="r" style="--i:2;--x:59.4;--y:33;--ny:33"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M97 33H59.4" /></svg><i aria-hidden="true"></i><span>body, aubergine <br>glazed ceramic</span></li>
</ol>
<ol class="tags" data-for-object="drone" hidden>
<li style="--i:0;--x:51;--y:27.2;--ny:11"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M3 11H51V27.2" /></svg><i aria-hidden="true"></i><span>shell, white abs</span></li>
<li style="--i:1;--x:33;--y:39;--ny:54"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M3 54H33V39" /></svg><i aria-hidden="true"></i><span>duct, red polycarbonate</span></li>
<li class="r" style="--i:2;--x:65.4;--y:26.4;--ny:12"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M97 12H65.4V26.4" /></svg><i aria-hidden="true"></i><span>rotor, white nylon</span></li>
<li class="r" style="--i:3;--x:47;--y:44.6;--ny:57"><svg viewBox="0 0 100 67.857" aria-hidden="true"><path pathLength="1" d="M97 57H47V44.6" /></svg><i aria-hidden="true"></i><span>leg, steel</span></li>
</ol>
</div>
</div>
<div class="pin-step" data-step="clay">
<h2>Clay</h2>
<p>The first renders are plain clay, to understand the form and pick the shots.</p>
<div class="pin-clip" data-no-click-close>
<div class="pin-frame" data-frame>
<img class="near on" loading="lazy" decoding="async" data-step="clay" data-object="tentacle" src="/images/render-pipeline/tentacle-clay.jpg" alt="The winged tentacle in plain clay" />
<img loading="lazy" decoding="async" data-step="clay" data-object="pusher" src="/images/render-pipeline/pusher-clay.jpg" alt="The button pusher in plain clay" />
<img loading="lazy" decoding="async" data-step="clay" data-object="lamp" src="/images/render-pipeline/lamp-clay.jpg" alt="The lamp in plain clay" />
<img loading="lazy" decoding="async" data-step="clay" data-object="drone" src="/images/render-pipeline/drone-clay.jpg" alt="The drone in plain clay" />
</div>
<div class="pin-bar"><span class="pin-cap">clay · tentacle</span></div>
</div>
</div>
<div class="pin-step" data-step="test">
<h2>Test</h2>
<p>Then come tests at 30% size. They’re ugly, but they show whether the light and the framing work before anything bigger starts.</p>
<div class="pin-clip" data-no-click-close>
<div class="pin-frame" data-frame>
<img class="near on" loading="lazy" decoding="async" data-step="test" data-object="tentacle" src="/images/render-pipeline/tentacle-test.webp" alt="A small, grainy test render of the winged tentacle, with clear red wings, in a wet concrete corridor" />
<img loading="lazy" decoding="async" data-step="test" data-object="pusher" src="/images/render-pipeline/pusher-test.webp" alt="A small, grainy test render of the button pusher, beside a tiled pool" />
<img loading="lazy" decoding="async" data-step="test" data-object="lamp" src="/images/render-pipeline/lamp-test.webp" alt="A small, grainy test render of the lamp, on a study desk in the evening, its glass globe lit" />
<img loading="lazy" decoding="async" data-step="test" data-object="drone" src="/images/render-pipeline/drone-test.webp" alt="A small, grainy test render of the drone, with clear red ducts, on a landing pad" />
</div>
<div class="pin-bar"><span class="pin-cap">test · tentacle</span></div>
</div>
</div>
<div class="pin-step" data-step="final">
<h2>Final</h2>
<p>The finals run on my laptop’s GPU, at 2–4 minutes each.</p>
<div class="pin-clip" data-no-click-close>
<div class="pin-frame" data-frame>
<img class="near on" loading="lazy" decoding="async" data-step="final" data-object="tentacle" src="/images/render-pipeline/tentacle-final.jpg" alt="The finished render: the winged tentacle, with clear red wings, in a wet concrete corridor" />
<img loading="lazy" decoding="async" data-step="final" data-object="pusher" src="/images/render-pipeline/pusher-final.jpg" alt="The finished render: the button pusher, beside a tiled pool" />
<img loading="lazy" decoding="async" data-step="final" data-object="lamp" src="/images/render-pipeline/lamp-final.jpg" alt="The finished render: the lamp, on a study desk in the evening, its glass globe lit" />
<img loading="lazy" decoding="async" data-step="final" data-object="drone" src="/images/render-pipeline/drone-final.jpg" alt="The finished render: the drone, with clear red ducts, on a landing pad" />
</div>
<div class="pin-bar"><span class="pin-cap">final · tentacle</span></div>
</div>
</div>
</div>
<div class="pin-window" data-no-click-close>
<div class="pin-frame" data-frame></div>
<div class="pin-bar"><div class="pin-count" aria-hidden="true"><i class="on"></i><i></i><i></i><i></i><i></i></div><span class="pin-cap">rhino · tentacle</span></div>
</div>
</section>
</div>

<section class="try">
<h2>Try for yourself</h2>
<p class="try-intro">Pick a part, then pick a material.</p>
<div class="try-bench" data-no-click-close>
<div class="try-frame"><div class="try-stage">
<canvas class="try-picture" role="img" aria-label="The winged tentacle"></canvas>
<noscript><img src="/images/render-pipeline/try/corridor.webp" alt="The winged tentacle in a wet concrete corridor" /></noscript>
<svg class="try-outlines" viewBox="-397 0 2306 1026" aria-hidden="true"><g data-of="wing"><path d="M675 401l0 4l-6 6l-8 -1l-5 5l7 13l0 5l-6 6l-14 -4l-1 6l-6 5l-6 -1l-6 -5l-3 1l3 17l-6 7l9 18l1 -8l3 -3l3 1l4 12l6 -9l7 1l2 -2l5 14l8 -9l4 3l5 -3l2 2l2 36l9 2l1 -6l5 2l2 -2l0 -12l3 -1l3 -10l-7 -90l-5 4zM645 397l-4 4l2 3l5 -3zM600 396l-12 9l8 13l10 6l4 -3l-1 -12zM631 367l-14 15l13 15l6 2l5 -5l-1 -12l-3 -8zM655 338l-9 13l10 11l8 5l2 -2l-3 -9l1 -10l-4 -7zM333 123l10 5l4 4l1 7l7 4l0 2l11 4l4 4l1 7l6 3l-2 2l-41 7l11 2l6 9l4 2l23 -1l9 4l-18 7l11 0l5 5l-2 2l-37 11l11 1l9 10l23 -2l-31 17l11 -1l10 9l19 -7l9 1l1 2l-16 18l7 -3l11 7l11 -11l1 2l-5 5l4 -3l2 1l-17 17l9 -3l10 7l11 -7l5 0l11 8l-17 23l8 -2l8 6l13 -16l5 -1l-9 14l4 -3l5 0l3 3l-16 23l8 -3l11 8l9 -16l9 -4l-8 19l3 -2l7 0l2 2l-8 25l6 1l19 15l4 -21l9 -4l0 29l3 -5l7 1l1 19l11 0l6 6l3 11l4 0l-2 -14l8 -8l8 1l9 11l12 -8l-7 -12l0 -5l6 -6l8 1l9 8l14 -14l-9 -13l0 -4l5 -6l6 -1l13 7l7 -8l1 -4l-33 -21l-32 -26l-64 -61l-54 -65l0 -7l-3 -6l-30 -17l-7 -11l-60 -25l10 9l-1 9l10 9l16 8l10 10l-1 2l-6 -1l-9 -9l-11 -3zM1086 69l-33 13l-18 12l-3 -16l9 -14l-7 -8l-3 -12l-32 48l-1 5l3 7l-13 21l3 11l9 6l2 4l3 63l-12 47l-13 23l-19 20l-25 17l-37 16l-26 6l-28 2l-18 10l-21 0l-41 22l-23 16l-14 13l-11 40l-3 38l11 2l5 10l14 7l1 11l5 7l4 2l10 -1l8 -11l3 12l8 6l6 0l8 -5l4 -13l3 4l6 -1l8 4l6 -5l24 11l5 -9l14 -2l-21 -9l7 -5l13 2l-14 -6l0 -2l11 3l-16 -9l4 -1l24 8l-8 -6l1 -2l-5 -12l1 -5l6 14l7 8l12 3l15 8l-12 -15l-1 -12l6 2l5 9l2 -11l6 0l2 15l22 -1l11 10l0 -13l15 0l7 4l1 8l11 -39l4 3l1 4l3 -39l9 7l1 30l22 -7l10 1l4 6l-2 -38l7 0l4 6l-5 -31l1 -6l5 5l9 28l23 -12l8 1l4 6l-11 -39l12 -7l7 0l6 6l-5 -10l1 -2l9 7l17 -14l5 0l7 5l-25 -36l9 -6l10 5l11 -11l12 5l-31 -28l4 -2l13 5l8 -8l13 4l-34 -28l4 -6l16 4l7 -9l13 3l-18 -13l9 -9l13 4l-30 -22l30 2l5 -11l11 0l-35 -14l3 -3l7 -1l0 -7l3 -5l9 -2l-45 -10l-2 -4l3 -4l9 -1l-36 -9l30 -5l0 -13l9 -4l-50 -4l1 -3l5 -2l-4 -14l7 -6l-29 7l-3 -1l20 -13l-5 -9l0 -7zM860 372l1 8l-6 6l0 -12zM902 365l-1 8l-7 6l-2 -11z" /><path d="M675 401l0 4l-6 6l-8 -1l-5 5l7 13l0 5l-6 6l-14 -4l-1 6l-6 5l-6 -1l-6 -5l-3 1l3 17l-6 7l9 18l1 -8l3 -3l3 1l4 12l6 -9l7 1l2 -2l5 14l8 -9l4 3l5 -3l2 2l2 36l9 2l1 -6l5 2l2 -2l0 -12l3 -1l3 -10l-7 -90l-5 4zM645 397l-4 4l2 3l5 -3zM600 396l-12 9l8 13l10 6l4 -3l-1 -12zM631 367l-14 15l13 15l6 2l5 -5l-1 -12l-3 -8zM655 338l-9 13l10 11l8 5l2 -2l-3 -9l1 -10l-4 -7zM333 123l10 5l4 4l1 7l7 4l0 2l11 4l4 4l1 7l6 3l-2 2l-41 7l11 2l6 9l4 2l23 -1l9 4l-18 7l11 0l5 5l-2 2l-37 11l11 1l9 10l23 -2l-31 17l11 -1l10 9l19 -7l9 1l1 2l-16 18l7 -3l11 7l11 -11l1 2l-5 5l4 -3l2 1l-17 17l9 -3l10 7l11 -7l5 0l11 8l-17 23l8 -2l8 6l13 -16l5 -1l-9 14l4 -3l5 0l3 3l-16 23l8 -3l11 8l9 -16l9 -4l-8 19l3 -2l7 0l2 2l-8 25l6 1l19 15l4 -21l9 -4l0 29l3 -5l7 1l1 19l11 0l6 6l3 11l4 0l-2 -14l8 -8l8 1l9 11l12 -8l-7 -12l0 -5l6 -6l8 1l9 8l14 -14l-9 -13l0 -4l5 -6l6 -1l13 7l7 -8l1 -4l-33 -21l-32 -26l-64 -61l-54 -65l0 -7l-3 -6l-30 -17l-7 -11l-60 -25l10 9l-1 9l10 9l16 8l10 10l-1 2l-6 -1l-9 -9l-11 -3zM1086 69l-33 13l-18 12l-3 -16l9 -14l-7 -8l-3 -12l-32 48l-1 5l3 7l-13 21l3 11l9 6l2 4l3 63l-12 47l-13 23l-19 20l-25 17l-37 16l-26 6l-28 2l-18 10l-21 0l-41 22l-23 16l-14 13l-11 40l-3 38l11 2l5 10l14 7l1 11l5 7l4 2l10 -1l8 -11l3 12l8 6l6 0l8 -5l4 -13l3 4l6 -1l8 4l6 -5l24 11l5 -9l14 -2l-21 -9l7 -5l13 2l-14 -6l0 -2l11 3l-16 -9l4 -1l24 8l-8 -6l1 -2l-5 -12l1 -5l6 14l7 8l12 3l15 8l-12 -15l-1 -12l6 2l5 9l2 -11l6 0l2 15l22 -1l11 10l0 -13l15 0l7 4l1 8l11 -39l4 3l1 4l3 -39l9 7l1 30l22 -7l10 1l4 6l-2 -38l7 0l4 6l-5 -31l1 -6l5 5l9 28l23 -12l8 1l4 6l-11 -39l12 -7l7 0l6 6l-5 -10l1 -2l9 7l17 -14l5 0l7 5l-25 -36l9 -6l10 5l11 -11l12 5l-31 -28l4 -2l13 5l8 -8l13 4l-34 -28l4 -6l16 4l7 -9l13 3l-18 -13l9 -9l13 4l-30 -22l30 2l5 -11l11 0l-35 -14l3 -3l7 -1l0 -7l3 -5l9 -2l-45 -10l-2 -4l3 -4l9 -1l-36 -9l30 -5l0 -13l9 -4l-50 -4l1 -3l5 -2l-4 -14l7 -6l-29 7l-3 -1l20 -13l-5 -9l0 -7zM860 372l1 8l-6 6l0 -12zM902 365l-1 8l-7 6l-2 -11z" /></g><g data-of="vertebra"><path d="M643 897l-4 -3l-11 -2l-1 5l-4 2l-1 8l-5 1l-1 -3l3 -13l-9 1l-1 8l-2 2l-4 -1l1 -7l-14 2l-11 -1l-3 6l-4 -1l0 -5l-5 0l-13 3l-1 9l8 3l29 1l12 5l24 1l12 -4l0 -7l5 -4zM565 853l6 3l29 3l27 7l23 0l1 -5l4 -4l0 -5l-4 -3l-11 -1l-3 3l-1 4l-2 2l-3 0l-1 -3l3 -7l-10 -1l-2 6l-4 -1l0 -4l-26 -1l-2 3l-3 0l-1 -4l-6 -1l-13 1zM585 791l-1 6l4 2l71 17l12 0l1 -6l-3 -2l-17 -2l-4 -3l-11 -1l-3 -2l-28 -5l-7 -3l-10 -2zM613 739l0 4l6 5l8 4l3 -4l2 0l2 7l16 7l5 4l3 -5l4 0l1 3l-4 5l7 4l3 0l3 -6l4 -4l2 0l1 4l-6 9l11 4l7 0l2 -5l6 -7l0 -3l-4 -4l-19 -9l-21 -4l-33 -13l-7 0zM855 522l-12 -2l-10 3l-1 -3l6 -5l-12 -6l-5 0l-5 7l1 10l-3 1l-2 -2l0 -6l-6 -2l2 -4l5 -2l-8 -1l-4 -5l-3 15l-12 5l-7 7l-2 5l0 5l5 9l0 3l-5 8l2 14l-6 10l1 8l-7 6l-2 9l-8 4l-5 5l-4 10l-11 0l-4 2l-8 10l0 9l3 6l10 -6l-2 -7l3 -3l8 2l5 5l1 6l-3 3l-9 -2l-9 6l7 7l-1 3l-5 -1l-14 -13l-11 -5l-9 1l-6 6l-2 10l5 9l9 -6l-2 -4l1 -4l7 2l6 7l-1 4l-7 -1l-9 6l9 9l5 12l14 -10l-2 -3l1 -5l10 5l3 5l-1 4l-7 -2l-17 11l-4 -2l-13 0l-6 -2l-19 -13l-7 -3l-7 -1l-6 4l-2 8l5 8l4 3l8 -8l4 2l0 2l-7 8l14 11l3 7l12 -12l4 2l0 2l-13 13l0 2l6 6l22 -24l3 -1l2 2l0 3l-14 13l0 3l-7 8l10 5l10 -1l4 -7l-2 -6l1 -3l9 1l5 -5l11 -2l5 -6l2 -13l12 3l10 -3l6 -8l2 -9l10 0l5 -2l14 -15l3 -10l4 -3l12 -2l6 -5l4 -9l0 -9l7 -3l7 -8l1 -11l-2 -7l6 -5l3 -6l0 -8l-5 -11l6 -8l1 -8l-3 -7l-7 -6l0 -2l5 -5l3 -9l-3 -8zM760 686l4 5l-1 4l-8 -1l-20 14l4 7l-1 4l-6 -1l-7 -7l1 -5l4 0l22 -16l3 -4zM799 663l-2 4l-23 15l-3 -1l1 -5l22 -14zM758 663l2 -2l6 0l2 4l4 1l0 3l-6 4l-4 0l-3 -2zM825 638l1 3l-12 13l-5 2l-1 -4l14 -14zM760 625l4 -3l10 2l4 5l0 5l-4 3l-8 -1l-2 2l-3 0l-1 -3l2 -2l-2 -3zM841 614l3 3l1 4l-3 4l-10 4l-2 -2l0 -5l6 -9zM775 608l4 -4l10 0l2 11l-2 2l-5 0l-8 -5zM807 603l0 -2l5 -4l8 1l0 3l-3 4l-6 0zM843 587l5 1l4 4l0 2l-8 8l-4 0l-6 -4l-1 -4l4 -5zM797 583l-2 10l-11 -2l0 -4l4 -4zM842 561l9 0l2 2l0 4l-5 4l-1 5l-3 0l-1 -3l-3 0l-4 -3l1 -5zM823 543l1 5l-4 3l-1 4l-3 0l-7 -5l0 -2l4 -4zM795 533l4 1l0 13l-4 -1zM843 531l5 0l3 2l0 2l-5 5l0 9l-4 -1l-1 -6l-4 0l-2 -2l0 -3zM857 500l-3 -6l-4 1l-4 4l10 4zM663 428l-7 -13l-10 -10l-16 -8l-12 -15l-11 -11l-6 -3l-5 0l-5 4l-1 7l7 12l7 -5l4 1l0 2l-7 7l8 13l1 12l11 -9l6 0l0 2l-14 12l-11 -3l-9 -9l-9 -18l-8 -8l-8 -1l-7 6l-1 5l2 9l4 1l10 -3l2 3l-1 3l-12 3l6 10l0 3l-3 1l-4 -3l-4 -7l-4 -18l-5 -7l-12 -1l-8 5l-5 -13l-7 -3l-6 0l-7 5l9 4l6 8l-1 9l-5 10l12 11l5 2l4 4l0 3l-2 4l-5 3l0 -8l-10 -8l-6 12l-3 -1l0 -7l-5 -4l-9 2l-10 16l9 6l5 -3l0 9l-2 4l-4 2l-1 -7l-10 -6l-2 5l0 13l5 7l12 2l5 -3l9 -13l8 -6l7 2l0 6l11 1l0 -3l3 -1l3 6l-2 8l-3 -1l-1 -4l-11 -1l0 5l4 10l4 4l11 1l6 -5l3 -9l4 -5l6 2l8 0l8 -3l6 6l7 1l8 -6l1 -8l8 3l4 0l6 -3l3 -5l0 -6l-7 -19l6 -5l4 1l-1 4l17 -13l4 2l-2 4l-21 14l3 4l6 3l5 -1l4 -4l2 -5l8 3l6 -1l5 -5zM610 444l-1 3l-8 3l-14 3l-4 -1l1 -5l14 -2l10 -4zM548 439l4 -2l2 6l12 3l0 -2l3 -1l3 6l-1 8l-3 1l-2 -6l-11 -3l-5 1l-4 -5zM547 416l-3 1l-10 -3l-3 -5l10 0l2 -3l2 0zM807 265l-20 -11l-15 1l-5 -8l-6 -4l-5 -1l-6 -7l-7 -3l-11 1l-6 4l-8 0l-9 6l-4 9l-8 1l-5 4l-4 8l1 10l-14 2l-7 9l1 9l6 9l7 -8l-2 -5l1 -3l6 1l7 9l-1 3l-7 -2l-6 8l5 10l0 8l-3 1l-13 -14l-9 -5l-7 -1l-4 2l-4 5l0 8l8 11l8 -10l3 0l2 2l0 2l-9 10l7 10l0 13l3 5l15 -20l2 0l3 5l-3 1l-15 19l-2 0l-12 -8l-15 -16l-8 -5l-7 -1l-7 7l3 10l6 7l7 -7l3 1l0 3l-6 7l8 11l0 9l2 5l2 0l11 -13l4 1l0 3l-13 14l2 3l2 0l5 -6l3 0l1 3l-5 6l0 2l3 2l20 -21l2 0l2 4l-19 20l8 1l6 -6l1 -4l10 4l5 -1l5 -5l0 -7l-6 -11l7 -4l3 -4l0 -5l7 -1l4 2l7 0l7 -7l0 -7l-5 -8l1 -8l2 -2l22 0l6 7l8 2l1 3l-8 10l0 6l6 8l5 1l23 -13l10 -9l10 -4l8 -1l9 -5l7 -10l0 -4l-3 -6l-6 -3l-9 1l2 10l2 0l1 3l-6 4l-5 1l-1 -3l4 -3l-2 -10l-9 1l-3 -2l1 -3l6 0l10 -4l7 -7l2 -5l0 -9l-2 -4l-7 -6l0 -9zM684 362l1 3l-7 7l-2 0l-1 -4l4 -6zM707 350l2 4l-20 25l-3 0l-1 -4l18 -23zM770 345l2 9l3 1l1 3l-8 5l-3 0l-1 -3l4 -3l-2 -11zM783 327l3 1l2 8l2 0l1 3l-3 3l-7 2l-1 -3l3 -2zM734 317l1 3l-16 21l-4 1l-1 -4l13 -17l4 -4zM709 314l1 3l-9 11l-1 5l-6 0l-1 -3l13 -16zM811 295l-2 7l-5 4l-6 1l-3 -2l0 -3l4 -5l7 -4zM755 291l0 5l-11 12l-3 0l-1 -3l12 -14zM729 290l1 4l-6 7l-4 0l-1 -3l8 -8zM709 265l5 7l0 6l-4 1l-5 -2l-5 6l-3 0l-1 -4l5 -5l-1 -9l2 -2zM717 251l3 -1l1 5l8 -3l1 4l-6 4l-4 0l-3 -3z" /><path d="M643 897l-4 -3l-11 -2l-1 5l-4 2l-1 8l-5 1l-1 -3l3 -13l-9 1l-1 8l-2 2l-4 -1l1 -7l-14 2l-11 -1l-3 6l-4 -1l0 -5l-5 0l-13 3l-1 9l8 3l29 1l12 5l24 1l12 -4l0 -7l5 -4zM565 853l6 3l29 3l27 7l23 0l1 -5l4 -4l0 -5l-4 -3l-11 -1l-3 3l-1 4l-2 2l-3 0l-1 -3l3 -7l-10 -1l-2 6l-4 -1l0 -4l-26 -1l-2 3l-3 0l-1 -4l-6 -1l-13 1zM585 791l-1 6l4 2l71 17l12 0l1 -6l-3 -2l-17 -2l-4 -3l-11 -1l-3 -2l-28 -5l-7 -3l-10 -2zM613 739l0 4l6 5l8 4l3 -4l2 0l2 7l16 7l5 4l3 -5l4 0l1 3l-4 5l7 4l3 0l3 -6l4 -4l2 0l1 4l-6 9l11 4l7 0l2 -5l6 -7l0 -3l-4 -4l-19 -9l-21 -4l-33 -13l-7 0zM855 522l-12 -2l-10 3l-1 -3l6 -5l-12 -6l-5 0l-5 7l1 10l-3 1l-2 -2l0 -6l-6 -2l2 -4l5 -2l-8 -1l-4 -5l-3 15l-12 5l-7 7l-2 5l0 5l5 9l0 3l-5 8l2 14l-6 10l1 8l-7 6l-2 9l-8 4l-5 5l-4 10l-11 0l-4 2l-8 10l0 9l3 6l10 -6l-2 -7l3 -3l8 2l5 5l1 6l-3 3l-9 -2l-9 6l7 7l-1 3l-5 -1l-14 -13l-11 -5l-9 1l-6 6l-2 10l5 9l9 -6l-2 -4l1 -4l7 2l6 7l-1 4l-7 -1l-9 6l9 9l5 12l14 -10l-2 -3l1 -5l10 5l3 5l-1 4l-7 -2l-17 11l-4 -2l-13 0l-6 -2l-19 -13l-7 -3l-7 -1l-6 4l-2 8l5 8l4 3l8 -8l4 2l0 2l-7 8l14 11l3 7l12 -12l4 2l0 2l-13 13l0 2l6 6l22 -24l3 -1l2 2l0 3l-14 13l0 3l-7 8l10 5l10 -1l4 -7l-2 -6l1 -3l9 1l5 -5l11 -2l5 -6l2 -13l12 3l10 -3l6 -8l2 -9l10 0l5 -2l14 -15l3 -10l4 -3l12 -2l6 -5l4 -9l0 -9l7 -3l7 -8l1 -11l-2 -7l6 -5l3 -6l0 -8l-5 -11l6 -8l1 -8l-3 -7l-7 -6l0 -2l5 -5l3 -9l-3 -8zM760 686l4 5l-1 4l-8 -1l-20 14l4 7l-1 4l-6 -1l-7 -7l1 -5l4 0l22 -16l3 -4zM799 663l-2 4l-23 15l-3 -1l1 -5l22 -14zM758 663l2 -2l6 0l2 4l4 1l0 3l-6 4l-4 0l-3 -2zM825 638l1 3l-12 13l-5 2l-1 -4l14 -14zM760 625l4 -3l10 2l4 5l0 5l-4 3l-8 -1l-2 2l-3 0l-1 -3l2 -2l-2 -3zM841 614l3 3l1 4l-3 4l-10 4l-2 -2l0 -5l6 -9zM775 608l4 -4l10 0l2 11l-2 2l-5 0l-8 -5zM807 603l0 -2l5 -4l8 1l0 3l-3 4l-6 0zM843 587l5 1l4 4l0 2l-8 8l-4 0l-6 -4l-1 -4l4 -5zM797 583l-2 10l-11 -2l0 -4l4 -4zM842 561l9 0l2 2l0 4l-5 4l-1 5l-3 0l-1 -3l-3 0l-4 -3l1 -5zM823 543l1 5l-4 3l-1 4l-3 0l-7 -5l0 -2l4 -4zM795 533l4 1l0 13l-4 -1zM843 531l5 0l3 2l0 2l-5 5l0 9l-4 -1l-1 -6l-4 0l-2 -2l0 -3zM857 500l-3 -6l-4 1l-4 4l10 4zM663 428l-7 -13l-10 -10l-16 -8l-12 -15l-11 -11l-6 -3l-5 0l-5 4l-1 7l7 12l7 -5l4 1l0 2l-7 7l8 13l1 12l11 -9l6 0l0 2l-14 12l-11 -3l-9 -9l-9 -18l-8 -8l-8 -1l-7 6l-1 5l2 9l4 1l10 -3l2 3l-1 3l-12 3l6 10l0 3l-3 1l-4 -3l-4 -7l-4 -18l-5 -7l-12 -1l-8 5l-5 -13l-7 -3l-6 0l-7 5l9 4l6 8l-1 9l-5 10l12 11l5 2l4 4l0 3l-2 4l-5 3l0 -8l-10 -8l-6 12l-3 -1l0 -7l-5 -4l-9 2l-10 16l9 6l5 -3l0 9l-2 4l-4 2l-1 -7l-10 -6l-2 5l0 13l5 7l12 2l5 -3l9 -13l8 -6l7 2l0 6l11 1l0 -3l3 -1l3 6l-2 8l-3 -1l-1 -4l-11 -1l0 5l4 10l4 4l11 1l6 -5l3 -9l4 -5l6 2l8 0l8 -3l6 6l7 1l8 -6l1 -8l8 3l4 0l6 -3l3 -5l0 -6l-7 -19l6 -5l4 1l-1 4l17 -13l4 2l-2 4l-21 14l3 4l6 3l5 -1l4 -4l2 -5l8 3l6 -1l5 -5zM610 444l-1 3l-8 3l-14 3l-4 -1l1 -5l14 -2l10 -4zM548 439l4 -2l2 6l12 3l0 -2l3 -1l3 6l-1 8l-3 1l-2 -6l-11 -3l-5 1l-4 -5zM547 416l-3 1l-10 -3l-3 -5l10 0l2 -3l2 0zM807 265l-20 -11l-15 1l-5 -8l-6 -4l-5 -1l-6 -7l-7 -3l-11 1l-6 4l-8 0l-9 6l-4 9l-8 1l-5 4l-4 8l1 10l-14 2l-7 9l1 9l6 9l7 -8l-2 -5l1 -3l6 1l7 9l-1 3l-7 -2l-6 8l5 10l0 8l-3 1l-13 -14l-9 -5l-7 -1l-4 2l-4 5l0 8l8 11l8 -10l3 0l2 2l0 2l-9 10l7 10l0 13l3 5l15 -20l2 0l3 5l-3 1l-15 19l-2 0l-12 -8l-15 -16l-8 -5l-7 -1l-7 7l3 10l6 7l7 -7l3 1l0 3l-6 7l8 11l0 9l2 5l2 0l11 -13l4 1l0 3l-13 14l2 3l2 0l5 -6l3 0l1 3l-5 6l0 2l3 2l20 -21l2 0l2 4l-19 20l8 1l6 -6l1 -4l10 4l5 -1l5 -5l0 -7l-6 -11l7 -4l3 -4l0 -5l7 -1l4 2l7 0l7 -7l0 -7l-5 -8l1 -8l2 -2l22 0l6 7l8 2l1 3l-8 10l0 6l6 8l5 1l23 -13l10 -9l10 -4l8 -1l9 -5l7 -10l0 -4l-3 -6l-6 -3l-9 1l2 10l2 0l1 3l-6 4l-5 1l-1 -3l4 -3l-2 -10l-9 1l-3 -2l1 -3l6 0l10 -4l7 -7l2 -5l0 -9l-2 -4l-7 -6l0 -9zM684 362l1 3l-7 7l-2 0l-1 -4l4 -6zM707 350l2 4l-20 25l-3 0l-1 -4l18 -23zM770 345l2 9l3 1l1 3l-8 5l-3 0l-1 -3l4 -3l-2 -11zM783 327l3 1l2 8l2 0l1 3l-3 3l-7 2l-1 -3l3 -2zM734 317l1 3l-16 21l-4 1l-1 -4l13 -17l4 -4zM709 314l1 3l-9 11l-1 5l-6 0l-1 -3l13 -16zM811 295l-2 7l-5 4l-6 1l-3 -2l0 -3l4 -5l7 -4zM755 291l0 5l-11 12l-3 0l-1 -3l12 -14zM729 290l1 4l-6 7l-4 0l-1 -3l8 -8zM709 265l5 7l0 6l-4 1l-5 -2l-5 6l-3 0l-1 -4l5 -5l-1 -9l2 -2zM717 251l3 -1l1 5l8 -3l1 4l-6 4l-4 0l-3 -3z" /></g><g data-of="tendon"><path d="M634 866l-8 1l-9 33l-1 9l6 0l2 -9l4 -3l7 -29zM618 864l-6 0l-9 40l5 0l2 -2zM588 858l-6 0l-8 30l-2 15l6 0zM653 814l-7 0l-13 31l-3 13l6 0l1 -4l3 -3zM637 810l-5 -1l-10 23l-6 21l7 -1l6 -20l9 -20zM601 802l-12 31l-4 17l6 0l6 -20l10 -24l0 -3zM681 764l-5 -2l-20 31l-5 13l7 0l7 -15l16 -24zM663 761l-4 -1l-6 8l-17 31l1 4l5 0l11 -22l11 -16zM635 749l-5 -1l-14 22l-11 25l6 1l11 -23l14 -22zM722 722l-7 -4l-23 23l-9 11l-1 4l6 2l18 -19l1 -4l12 -11l3 0zM700 720l-6 -2l-27 30l0 3l6 1l12 -15l15 -15zM673 701l-4 -1l-14 14l-19 24l0 3l4 2l3 -2l15 -20l16 -16zM739 689l-2 -2l-5 1l-18 13l-3 4l7 2l21 -15zM763 688l-3 -3l-5 2l-31 23l0 2l7 6l2 0l5 -4l-2 -4l20 -15l9 1zM717 669l-5 -4l-33 25l-1 4l5 2zM774 667l-5 -3l-10 8l6 3l8 -5zM800 662l-6 0l-23 15l0 5l4 1l13 -9l5 -1l1 -3l7 -4zM792 646l7 2l0 -3l-2 -2l-3 0zM753 646l-3 -3l-3 0l-24 15l1 4l6 0l21 -13zM826 638l-3 -1l-16 16l3 5l4 -2l14 -15zM777 625l-4 -2l-13 11l-1 3l2 3l3 0l13 -12zM806 628l8 -2l0 -4l-6 -1zM840 613l-5 1l-5 11l0 4l3 2l3 -2l6 -14zM788 603l-2 0l-6 11l4 4l2 -1l6 -11zM812 597l-2 8l9 1l1 -9zM844 587l-3 3l-1 12l5 2l3 -16zM793 582l-3 11l6 2l2 -13zM810 576l0 3l3 2l9 1l0 -11l-9 2zM843 561l0 16l6 0l0 -16zM798 558l-3 1l-1 12l6 1l1 -13zM811 546l-2 2l0 3l4 3l0 -8zM816 543l-1 11l1 2l5 1l0 -12l-1 -2zM795 533l0 15l6 0l-1 -15zM846 531l-5 1l2 19l5 -1zM798 518l-5 5l6 -1zM839 515l0 7l6 -1l0 -3zM808 514l-2 1l-1 4l4 0zM812 511l0 15l1 2l5 0l-2 -17zM511 463l1 4l18 4l15 -1l-1 -5l-17 -1l-12 -4zM610 442l-3 -2l-5 4l-18 3l-1 15l7 -3l0 -6l20 -5zM546 443l0 4l4 2l22 5l0 -7l-3 -6l-4 5l-8 -2l-3 -3l-6 -1zM471 441l1 3l12 9l16 8l1 -7l-7 -3l-17 -13l-3 0zM591 433l-10 4l2 6l10 -4zM648 421l-4 -3l-14 11l-4 -3l-5 2l-4 4l3 9l2 1l12 -7l13 -10zM505 427l2 4l8 5l3 -1l2 -5l9 8l-1 4l6 1l3 -5l0 -4l-21 -17l-4 4l0 4l-3 -1zM629 413l-5 -3l-16 12l-1 3l4 3l3 -1l14 -11zM530 407l1 5l3 3l11 2l3 -1l-1 -6zM579 408l-2 -3l-4 0l-6 3l-8 1l0 6l3 1l16 -5zM658 393l-3 0l-10 11l1 3l4 2l9 -10l1 -4zM825 385l-2 6l2 0zM678 385l-26 26l4 5l25 -25l0 -3zM610 388l-5 -3l-18 13l-1 3l2 4l16 -10zM660 380l-2 -2l-3 0l-18 19l-2 4l6 2l19 -20zM793 356l-2 0l-3 5l3 -1zM636 355l-2 0l-20 21l0 3l3 3l22 -22zM709 350l-3 -1l-22 27l3 5l2 0l21 -26zM813 347l0 4l6 -1l-1 -4zM766 345l0 5l3 13l5 -2l0 -6l-3 -11zM685 344l-3 0l-18 23l1 2l6 1l3 -4l0 6l5 1l7 -10l-4 -3l-3 2l-1 -2l10 -12zM678 361l1 2l-3 3l-1 -2zM782 341l-2 0l-2 4l4 0zM701 334l2 2l3 0l-2 -3zM785 325l-3 3l2 16l3 0l3 -2l-3 -16zM766 325l-5 2l2 8l5 -2zM712 321l-1 3l3 1l1 -2l-1 -2zM664 321l-4 2l-18 23l3 5l3 -1l19 -24zM734 316l-4 1l-17 22l3 5l4 -2l16 -21l0 -3zM810 315l-3 1l-1 3l4 18l2 1l4 -3l-4 -19zM709 313l-2 0l-15 18l0 2l4 2l3 -1l12 -16l0 -3zM780 303l-4 3l0 3l-3 2l0 2l2 0l1 -3l1 2l5 -2zM803 295l-3 3l3 9l5 -2l0 -4l-2 -6zM755 290l-2 0l-14 16l3 4l3 0l12 -14l0 -4zM732 292l-2 -2l-3 0l-9 9l0 3l7 0l7 -8zM689 290l-5 3l-15 19l3 4l3 0l16 -20l1 -3zM800 283l-4 5l4 -3zM760 276l1 6l4 4l11 -7l-3 -5l-8 5l-2 -5l-2 0zM785 271l1 5l4 2l0 -6zM711 266l-4 1l-12 13l3 5l2 0l13 -14l0 -3zM730 251l-6 2l-6 6l3 3l4 -1l7 -5zM742 249l1 4l5 3l0 -5z" /><path d="M634 866l-8 1l-9 33l-1 9l6 0l2 -9l4 -3l7 -29zM618 864l-6 0l-9 40l5 0l2 -2zM588 858l-6 0l-8 30l-2 15l6 0zM653 814l-7 0l-13 31l-3 13l6 0l1 -4l3 -3zM637 810l-5 -1l-10 23l-6 21l7 -1l6 -20l9 -20zM601 802l-12 31l-4 17l6 0l6 -20l10 -24l0 -3zM681 764l-5 -2l-20 31l-5 13l7 0l7 -15l16 -24zM663 761l-4 -1l-6 8l-17 31l1 4l5 0l11 -22l11 -16zM635 749l-5 -1l-14 22l-11 25l6 1l11 -23l14 -22zM722 722l-7 -4l-23 23l-9 11l-1 4l6 2l18 -19l1 -4l12 -11l3 0zM700 720l-6 -2l-27 30l0 3l6 1l12 -15l15 -15zM673 701l-4 -1l-14 14l-19 24l0 3l4 2l3 -2l15 -20l16 -16zM739 689l-2 -2l-5 1l-18 13l-3 4l7 2l21 -15zM763 688l-3 -3l-5 2l-31 23l0 2l7 6l2 0l5 -4l-2 -4l20 -15l9 1zM717 669l-5 -4l-33 25l-1 4l5 2zM774 667l-5 -3l-10 8l6 3l8 -5zM800 662l-6 0l-23 15l0 5l4 1l13 -9l5 -1l1 -3l7 -4zM792 646l7 2l0 -3l-2 -2l-3 0zM753 646l-3 -3l-3 0l-24 15l1 4l6 0l21 -13zM826 638l-3 -1l-16 16l3 5l4 -2l14 -15zM777 625l-4 -2l-13 11l-1 3l2 3l3 0l13 -12zM806 628l8 -2l0 -4l-6 -1zM840 613l-5 1l-5 11l0 4l3 2l3 -2l6 -14zM788 603l-2 0l-6 11l4 4l2 -1l6 -11zM812 597l-2 8l9 1l1 -9zM844 587l-3 3l-1 12l5 2l3 -16zM793 582l-3 11l6 2l2 -13zM810 576l0 3l3 2l9 1l0 -11l-9 2zM843 561l0 16l6 0l0 -16zM798 558l-3 1l-1 12l6 1l1 -13zM811 546l-2 2l0 3l4 3l0 -8zM816 543l-1 11l1 2l5 1l0 -12l-1 -2zM795 533l0 15l6 0l-1 -15zM846 531l-5 1l2 19l5 -1zM798 518l-5 5l6 -1zM839 515l0 7l6 -1l0 -3zM808 514l-2 1l-1 4l4 0zM812 511l0 15l1 2l5 0l-2 -17zM511 463l1 4l18 4l15 -1l-1 -5l-17 -1l-12 -4zM610 442l-3 -2l-5 4l-18 3l-1 15l7 -3l0 -6l20 -5zM546 443l0 4l4 2l22 5l0 -7l-3 -6l-4 5l-8 -2l-3 -3l-6 -1zM471 441l1 3l12 9l16 8l1 -7l-7 -3l-17 -13l-3 0zM591 433l-10 4l2 6l10 -4zM648 421l-4 -3l-14 11l-4 -3l-5 2l-4 4l3 9l2 1l12 -7l13 -10zM505 427l2 4l8 5l3 -1l2 -5l9 8l-1 4l6 1l3 -5l0 -4l-21 -17l-4 4l0 4l-3 -1zM629 413l-5 -3l-16 12l-1 3l4 3l3 -1l14 -11zM530 407l1 5l3 3l11 2l3 -1l-1 -6zM579 408l-2 -3l-4 0l-6 3l-8 1l0 6l3 1l16 -5zM658 393l-3 0l-10 11l1 3l4 2l9 -10l1 -4zM825 385l-2 6l2 0zM678 385l-26 26l4 5l25 -25l0 -3zM610 388l-5 -3l-18 13l-1 3l2 4l16 -10zM660 380l-2 -2l-3 0l-18 19l-2 4l6 2l19 -20zM793 356l-2 0l-3 5l3 -1zM636 355l-2 0l-20 21l0 3l3 3l22 -22zM709 350l-3 -1l-22 27l3 5l2 0l21 -26zM813 347l0 4l6 -1l-1 -4zM766 345l0 5l3 13l5 -2l0 -6l-3 -11zM685 344l-3 0l-18 23l1 2l6 1l3 -4l0 6l5 1l7 -10l-4 -3l-3 2l-1 -2l10 -12zM678 361l1 2l-3 3l-1 -2zM782 341l-2 0l-2 4l4 0zM701 334l2 2l3 0l-2 -3zM785 325l-3 3l2 16l3 0l3 -2l-3 -16zM766 325l-5 2l2 8l5 -2zM712 321l-1 3l3 1l1 -2l-1 -2zM664 321l-4 2l-18 23l3 5l3 -1l19 -24zM734 316l-4 1l-17 22l3 5l4 -2l16 -21l0 -3zM810 315l-3 1l-1 3l4 18l2 1l4 -3l-4 -19zM709 313l-2 0l-15 18l0 2l4 2l3 -1l12 -16l0 -3zM780 303l-4 3l0 3l-3 2l0 2l2 0l1 -3l1 2l5 -2zM803 295l-3 3l3 9l5 -2l0 -4l-2 -6zM755 290l-2 0l-14 16l3 4l3 0l12 -14l0 -4zM732 292l-2 -2l-3 0l-9 9l0 3l7 0l7 -8zM689 290l-5 3l-15 19l3 4l3 0l16 -20l1 -3zM800 283l-4 5l4 -3zM760 276l1 6l4 4l11 -7l-3 -5l-8 5l-2 -5l-2 0zM785 271l1 5l4 2l0 -6zM711 266l-4 1l-12 13l3 5l2 0l13 -14l0 -3zM730 251l-6 2l-6 6l3 3l4 -1l7 -5zM742 249l1 4l5 3l0 -5z" /></g><g data-of="claw"><path d="M417 304l-15 8l-1 2l7 9l20 11l11 12l-10 22l24 17l3 -4l2 0l9 9l-6 12l-6 1l-12 6l-4 0l-42 -12l-8 0l-14 -11l-10 0l4 11l18 19l13 -2l4 6l27 11l6 -7l2 3l-1 4l4 6l2 8l10 6l3 0l11 -6l9 -11l8 -5l15 1l6 -3l8 -8l5 -9l2 -8l-1 -7l-8 -7l-7 -1l-2 -2l1 -18l-3 -5l-8 -5l-8 2l-5 -2l-8 1l-2 -3l1 -6l-20 -18l-3 -1l-3 2l-4 -4l2 -4l-6 -11z" /><path d="M417 304l-15 8l-1 2l7 9l20 11l11 12l-10 22l24 17l3 -4l2 0l9 9l-6 12l-6 1l-12 6l-4 0l-42 -12l-8 0l-14 -11l-10 0l4 11l18 19l13 -2l4 6l27 11l6 -7l2 3l-1 4l4 6l2 8l10 6l3 0l11 -6l9 -11l8 -5l15 1l6 -3l8 -8l5 -9l2 -8l-1 -7l-8 -7l-7 -1l-2 -2l1 -18l-3 -5l-8 -5l-8 2l-5 -2l-8 1l-2 -3l1 -6l-20 -18l-3 -1l-3 2l-4 -4l2 -4l-6 -11z" /></g></svg>
</div></div>
<div class="deck">
<div role="group" aria-label="part"><p class="deck-field" aria-hidden="true">part</p>
<div class="deck-parts">
<button type="button" class="key on" data-part="wing" aria-pressed="true">wings</button>
<button type="button" class="key" data-part="vertebra" aria-pressed="false">vertebrae</button>
<button type="button" class="key" data-part="tendon" aria-pressed="false">tendons</button>
<button type="button" class="key" data-part="claw" aria-pressed="false">claw</button>
</div></div>
<div role="group" aria-label="material"><p class="deck-field" aria-hidden="true">material</p>
<div class="deck-materials" data-materials="wing">
<button type="button" class="key on" data-material="red" aria-pressed="true"><span class="ball" data-ball="red" aria-hidden="true"></span>red polycarbonate</button>
<button type="button" class="key" data-material="pearl" aria-pressed="false"><span class="ball" data-ball="pearl" aria-hidden="true"></span>pearl resin</button>
<button type="button" class="key" data-material="brass" aria-pressed="false"><span class="ball" data-ball="brass" aria-hidden="true"></span>brass</button>
<button type="button" class="key" data-material="blued" aria-pressed="false"><span class="ball" data-ball="blued" aria-hidden="true"></span>heat-blued steel</button>
</div>
<div class="deck-materials" data-materials="vertebra" hidden>
<button type="button" class="key on" data-material="porcelain" aria-pressed="true"><span class="ball" data-ball="porcelain" aria-hidden="true"></span>porcelain</button>
<button type="button" class="key" data-material="red" aria-pressed="false"><span class="ball" data-ball="red" aria-hidden="true"></span>red polycarbonate</button>
<button type="button" class="key" data-material="chrome" aria-pressed="false"><span class="ball" data-ball="chrome" aria-hidden="true"></span>chrome</button>
<button type="button" class="key" data-material="walnut" aria-pressed="false"><span class="ball" data-ball="walnut" aria-hidden="true"></span>walnut</button>
</div>
<div class="deck-materials" data-materials="tendon" hidden>
<button type="button" class="key on" data-material="silicone" aria-pressed="true"><span class="ball" data-ball="silicone" aria-hidden="true"></span>red silicone</button>
<button type="button" class="key" data-material="steel" aria-pressed="false"><span class="ball" data-ball="steel" aria-hidden="true"></span>steel</button>
<button type="button" class="key" data-material="glow" aria-pressed="false"><span class="ball" data-ball="glow" aria-hidden="true"></span>neon</button>
<button type="button" class="key" data-material="rubber" aria-pressed="false"><span class="ball" data-ball="rubber" aria-hidden="true"></span>black rubber</button>
</div>
<div class="deck-materials" data-materials="claw" hidden>
<button type="button" class="key on" data-material="steel" aria-pressed="true"><span class="ball" data-ball="steel" aria-hidden="true"></span>steel</button>
<button type="button" class="key" data-material="brass" aria-pressed="false"><span class="ball" data-ball="brass" aria-hidden="true"></span>brass</button>
<button type="button" class="key" data-material="red" aria-pressed="false"><span class="ball" data-ball="red" aria-hidden="true"></span>red polycarbonate</button>
<button type="button" class="key" data-material="blued" aria-pressed="false"><span class="ball" data-ball="blued" aria-hidden="true"></span>heat-blued steel</button>
</div>
</div>
<div role="group" aria-label="setting"><p class="deck-field" aria-hidden="true">setting</p>
<div class="deck-settings">
<button type="button" class="key on" data-setting="corridor" aria-pressed="true"><span class="thumb" aria-hidden="true"></span>corridor</button>
<button type="button" class="key" data-setting="pool" aria-pressed="false"><span class="thumb" aria-hidden="true"></span>pool</button>
<button type="button" class="key" data-setting="salt" aria-pressed="false"><span class="thumb" aria-hidden="true"></span>salt flat</button>
</div></div>
</div>
</div>
</section>

<section class="log">
<div class="log-words">
<h2>Cut from a log</h2>
<p>Wrap a photo of wood around a part and the grain goes wrong at the first corner. So I asked for a 3D texture that would show a realistic grain given the direction of cut.</p>
<p>Now each solid wooden part is cut from its own virtual log. The grain is procedural: it’s worked out from where the part sits in the tree, so the rings carry on round every corner and curve, the way they do in real timber.</p>
<div class="log-pick" data-no-click-close>
<p class="log-tag">Drag the part around the log. <b class="log-where">part way out</b></p>
<div class="log-end"><img loading="lazy" decoding="async" src="/images/render-pipeline/log/end.webp" alt="The end of the log, with its rings" /><canvas aria-hidden="true"></canvas><svg viewBox="-440 -440 880 880"><g class="log-grip" tabindex="0" role="slider" aria-label="Where in the tree the part is cut from" aria-valuemin="0" aria-valuemax="100" aria-valuenow="60" aria-valuetext="part way out"><circle class="log-pulse" r="96" /><polygon points="95,-20 90,-58 75,-89 52,-115 -5,-146 -40,-149 -70,-136 -94,-110 -114,-53 -114,-14 -104,18 -81,50 29,147 38,150 49,151 59,147 68,140 74,131 94,-9" /><path d="M0 -40V40M-40 0H40" /><path class="tips" d="M0 -66l17 24h-34zM0 66l17 -24h-34zM-66 0l24 17v-34zM66 0l-24 17v-34z" /></g></svg></div>
</div>
</div>
<div class="log-view" data-no-click-close><img loading="lazy" decoding="async" src="/images/render-pipeline/log/still.jpg" alt="The lamp’s body in larch, its grain running through as if it was cut from the log" /><canvas aria-hidden="true"></canvas></div>
</section>

<section class="shots">
<h2>More renders</h2>
<div class="shots-grid">
<figure><img loading="lazy" decoding="async" src="/images/render-pipeline/more-drone.jpg" alt="The drone perched on an ash rod at sunset, light coming through its clear red ducts" /><figcaption>duct, red polycarbonate</figcaption></figure>
<figure><img loading="lazy" decoding="async" src="/images/render-pipeline/more-lamp.jpg" alt="The lamp among old books on a cherry shelf, its globe lit" /><figcaption>body, aubergine glazed ceramic</figcaption></figure>
<figure><img loading="lazy" decoding="async" src="/images/render-pipeline/more-pusher.jpg" alt="The button pusher on a workshop bench" /><figcaption>bed, walnut, grain y</figcaption></figure>
</div>
</section>

## Overnight

<section class="proj-row proj-row--rev">
  <figure class="proj-media">
    <div class="carousel">
      <img loading="lazy" decoding="async" src="/images/render-pipeline/detail-wing.jpg" alt="One of the tentacle’s wings close up, white against red" />
      <img loading="lazy" decoding="async" src="/images/render-pipeline/detail-front.jpg" alt="The drone close up on yellow, its clear red ducts and white rotors" />
      <img loading="lazy" decoding="async" src="/images/render-pipeline/detail-glaze.jpg" alt="The lamp close up: dark aubergine glaze, a braided cable, and the top of its glowing glass globe" />
      <img loading="lazy" decoding="async" src="/images/render-pipeline/detail-corner.jpg" alt="A walnut corner block on the button pusher, its grain running round the corner" />
      <img loading="lazy" decoding="async" src="/images/render-pipeline/detail-spine.jpg" alt="Porcelain vertebrae threaded on red tendons" />
    </div>
  </figure>
  <div class="proj-text">Once a scene is ready it goes into a queue, and the laptop works through it without me. One night in October it got through 17 different sets and 50 renders between half past two and half past five.</div>
</section>

## Notes

I still model the object, name its parts and choose what’s worth keeping. Most of the rest is me saying what’s wrong:

<div class="qa">
  <p class="qa-kicker">what I said &amp; what changed</p>
  <ol class="qa-list">
    <li>
      <span class="qa-q">“the kitchen looks definitely rendered and very barren atm”</span>
      <span class="qa-a">The room got a doorway into a second room, skirting boards, sockets, and things left lying about.</span>
    </li>
    <li>
      <span class="qa-q">“That bobcat looks taxidermy, can you find a different model?”</span>
      <span class="qa-a">A small glass lynx took its place.</span>
    </li>
    <li>
      <span class="qa-q">“make the beach look busier, maybe add people?”</span>
      <span class="qa-a">Hiri Hut got parasols, loungers and people on the sand.</span>
    </li>
    <li>
      <span class="qa-q">“is it possible to have like a 3D texture that would show a realistic grain given the direction of cut?”</span>
      <span class="qa-a">Solid wooden parts are now cut from their own log.</span>
    </li>
  </ol>
</div>

## In use

<div class="hero-pair">
  <img loading="lazy" decoding="async" src="/images/design-sprint/hut-dusk.jpg" alt="The surf hut lit up at dusk, with parasols, loungers and people on the beach" />
  <img loading="lazy" decoding="async" src="/images/design-sprint/surfboard-racks.jpg" alt="Two surfboards standing in the curved timber racks" />
</div>

I used it for <a href="/p/design-sprint/">Hiri Hut</a>, the surf hut from a three-day design sprint. Nothing in that model was named, so every material had to be worked out from the shapes.

<section class="skill">
<h2>Get the skill</h2>
<p>The whole thing is one text file. Copy it, paste it into Claude with a CAD model, and ask for a render. This version leaves out my own folders and scripts, so Claude writes its own.</p>
<div class="skill-box" data-no-click-close>
<div class="skill-bar"><span class="skill-name">SKILL.md</span><button type="button" class="key" data-copy><span aria-live="polite">copy</span></button></div>

<pre class="skill-text" tabindex="0" role="region" aria-label="The text of the skill">
---
name: cad-photoreal-render
description: Photoreal Blender renders of CAD models (STEP, OBJ or 3DM, from Rhino or anything else). The names of the parts decide the materials and the grain. Use it when someone wants renders of a product, furniture or object they have modelled.
---

# CAD to photoreal render

Raphael Murray-Browne, tremayah.com

You set up a real scene in Blender around someone's own 3D model, then render it with Cycles. The object in every picture is their geometry. Never redraw it, swap it or generate it. No scripts come with this file: write them in Python as you go, and keep them so the next model is quicker.

## 1. Before you start

- You need Blender. Either `pip install bpy` (Blender as a Python module, CPU only in most sandboxes) or Blender on their computer, run with `blender -b -P script.py`.
- Also useful: `pip install cadquery-ocp rhino3dm scikit-image scipy pillow numpy`.
- Ask what the object is for and where it would live, unless that's obvious. Look at any reference they name.
- Check the units and the overall size, and find the floor. If something looks wrong for that kind of object, say so. Don't fix the design without asking.
- Textures, skies and props: Poly Haven is free to use (CC0). If you can't download, ask them to. Note the licence of anything from elsewhere.

## 2. Model to mesh

- STEP is best. Read it with OpenCascade and round the hard edges before meshing: about 1.5 mm for wood, 1 mm for stone, 0.6 mm for metal. If an edge won't take it, try 0.6 of that, then 0.35.
- Leave an edge sharp where two parts touch, or joints and inlays end up sitting in grooves.
- Mesh finely (0.05 mm chord, 0.18 rad), so curves get smooth highlights. Add a 0.3 mm bevel in the shader for edges you missed.
- Keep every part's name. In a STEP file from Rhino they're on MANIFOLD_SOLID_BREP. In 3DM and OBJ files they're the object names.
- Delete a primitive's default UVs before writing your own at real-world scale.

## 3. Names decide materials

Read each name as: part, material, grain direction. For example:

- `leg, walnut, grain z` is solid walnut with the grain running along z
- `panel, oak veneer` is a thin sheet, bookmatched, with banded edges
- `carriage, red anodised` is coloured metal with a fine brushed finish
- `globe, opal glass` lets light through and scatters it

No grain direction? Use the part's longest axis. No material? Work it out from the shape, and list your guesses. So changing what something is made of only means changing its name.

Every surface needs a little variation in roughness. Large hazy patches just look dirty.

## 4. Solid wood: cut it from a log

A flat photo of wood goes wrong at the first corner. For solid parts, make the grain in 3D:

1. Give each part its own log. The log runs along the part's grain direction, or its longest axis.
2. Choose where the middle of the tree is. Close to the part gives arches and closed rings. Far away gives straight lines.
3. For each point on the surface, work out its distance from the middle of the tree and how far it is along the log. Distance decides the ring. Distance along the log stretches the fibres.
4. Bend it: wobble the rings slowly, vary their width, and tilt the log a degree or two.
5. Each ring goes slowly from pale to dark, then snaps back to pale. Add fine fibres and pores. End grain shows rings without any extra work.

Use a veneer scan for flat boards and veneers. This is for solid timber.

## 5. The setting

- Pick it from the object. A lamp, a chair and a drone want different places.
- Have one clear source of light: a window on one side, a warm lamp at night, or a softbox in a studio. Low sun across a surface shows grain. Flat light hides it.
- Use AgX for colour. If the top of something bleaches out, turn the light down, not the colour.
- Scanned props look real and procedural ones don't. Three to five things of different heights is plenty. Never cover the interesting part of the object.
- Break up anything regular. Turn a book, pull out a chair, move things off the grid.
- In a room, small things stop it looking like a render: skirting, a socket, a doorway into a second, dimmer room.
- Chrome only looks as good as what it reflects. Build bright strips and a dark floor for it.

## 6. The camera

- For rooms, keep the camera level and shift the lens, so vertical lines stay vertical.
- Good set: a three-quarter view, a straight-on one, a low one, and two close-ups of joints or changes of material.
- Close-ups: f/11 to f/16 at small scale, focused on the part that matters. A close-up of a flat, plain area is just a blur.
- Before rendering, project the object's corners into the camera to check it fits.
- To match a Rhino view: Rhino measures its lens against the shorter side of the viewport, so half the angle of view on that side is atan(12 / lens).

## 7. The order to work in

1. **Clay.** Everything in one grey. Understand the form and pick the shots.
2. **Tests.** 30% size and about 32 samples. Look at every one. Fix one thing at a time.
3. **Finals.** Around 1800 px wide and 400 to 1000 samples, on a GPU if there is one. Queue them so they can run overnight, write progress to a file, and skip any that are already done. Check the first one before trusting the rest.
4. **Finish.** A slight vignette, a little bloom, a touch of grain. Less on clean studio shots.

Show each picture as it lands, so they can change direction early.

## 8. Things that go wrong

- With caustics off, glass blocks light. For a picture frame or a window, mix transparent with a faint gloss instead of using glass.
- Skies often contain a sun. If you add your own, remove theirs or you get two shadows.
- Props float or sink if you place them by their bounding box after turning them. Use the real lowest point.
- Rendering paths must be absolute, or the picture saves somewhere you won't find it.
- Large glowing surfaces that are only for looks should be left out of light sampling, or renders take many times longer.
- A tiny scene needs the camera's near clipping distance lowered.

## 9. Handing over

Send the pictures, then say what you assumed: scale, materials, anything you guessed. Mention anything the renders showed about the design. Credit anything that needs it.
</pre>

</div>
</section>

<div class="proj-credits">
<p>Modelled in Rhino, rendered in Blender (Cycles) by Claude. Skies, scanned props and most textures: <a href="https://polyhaven.com">Poly Haven</a> (CC0) and <a href="https://www.blenderkit.com">BlenderKit</a>.</p>
</div>
