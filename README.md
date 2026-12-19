# Axis 290 | Monocopter design study

Explore the Rev B mechanical assembly in 3D. The viewer lets you inspect how the electronics tray, battery rack, servo seats and control vanes fit within the frame.

**Design status** · This is a geometry and fit study. The slider illustrates vane motion. It does not predict thrust, stability, structural strength or flight performance.

## Run locally

Download or clone the repository. From its root, run the following with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local viewer](http://127.0.0.1:8000/) in a WebGL 2 browser. Opening the HTML file directly can prevent the browser from loading the modules and geometry.

## Inspect Rev B

1. Drag to orbit and scroll to zoom. Start with the ring and landing struts.
2. Choose **Open bay** to inspect the electronics area, then **Explode** to see how the assembly separates.
3. Move **Vanes** to compare control surface positions. **Reset** restores the starting view.
4. Select one of 13 part models to isolate its geometry. Return to **Rev B assembly** for the full view.

## Source files

- [axis.mjs](axis.mjs) builds the assembly, camera and interactive controls.
- [revB.json](revB.json) stores triangle coordinates for 13 part types and their assembly placements.
- [index.html](index.html) contains the viewer layout and controls.
- Three.js r180 is bundled locally under its [MIT license](vendor/THREE-LICENSE.txt).

The mesh data is for visualization. It is not a parametric CAD source or a validated manufacturing release.
