# Reading the movement viewer

The browser experiments and the recording viewer share one viewer. The [vowel](vowels.md) and [consonant](consonants.md) charts have their own displays. Select a channel and scrub either the movement plot or the original lab controls. The arrows step one sample. Experiments with a synthesized trial start at 1×. The audio clock drives the viewer when Sound is checked. At ½× and ¼× the sound slows with the movement, lowering pitch by one and two octaves respectively. Uncheck Sound for silent playback. The waveform and spectrum are generated locally from that trial. The comparison ring and dashed trace use the alternate model or posture at the same sample, where available. Comparison audio on the original controls plays separately.

## What a marker means

- **Phrase boundaries and Sharing the jaw** use a schematic 6 mm lip aperture. Closure L and jaw raising J imply upper lip lowering (L − J)/2 and lower lip raising (L + J)/2. This preserves the total closure. The tip follows its absolute task trajectory. Horizontal origins, baseline heights and the tissue guide are illustrative.
- **Vocal tract shape** samples the current static model near wall stations 49, 89, 117 and 145 mm plus the lip end and a rotated jaw guide. The 900 ms display holds one shape. In word mode the viewer uses the actual [LINK/5](tract-link.md) frames and audio areas at 1 ms intervals. Tongue markers interpolate at fixed wall positions to avoid jumps from changing section centers. Opening a GL-03/2 file selects the always-controlled trial. Different postures can have different numbers of sections.
- **Gestural coordination and the editor** show reconstructed surface stations. The upper wall is fixed. The browser score format and movement controller are distinct from the command-line engine. The temporary adapter in scope/bridge.js samples the neutral GL-04 midline once, then keeps that grid fixed while computing the gap and regional area at each millisecond. This sacrifices posture-dependent length during movement. GL-02 and GL-03 use the same adapter with a partially narrowed starting posture. No change to the static geometry or score engine is required.
- **Articulatory setting** uses two separate rulers for the ultrasound and optical distances in [Wilson and Gick (2014)](https://doi.org/10.1044/2013_JSLHR-S-12-0345), author manuscript Tables 1–3. Rings mark the measured means. The movement around them is [simulated](setting.md). Each ruler covers the measured and the simulated range, and larger distances lie to the right. The two distances have different origins and do not form one picture.
- **EMA recordings** display user-supplied XY data in their own coordinate system. The example is synthetic. No sample is uploaded. Follow the format in [the recording viewer](../scope/index.html). See [how to measure two windows](measuring.md). Files must already be corrected and aligned. The viewer does not establish the provenance of imported recordings.

X increases anteriorly and Y superiorly. Values are in mm. Trails cover up to 100 ms. The dashed vector joins the initial position and current sample. Speed is the norm of the centered first difference with one-sided endpoints. Acceleration magnitude uses the second difference with the nearest interior estimate repeated at each end. No smoothing is applied. Contact clipping, discontinuities, and measurement noise can dominate derivatives. Lip distance in imported data is the distance between markers. It need not equal a physical airway gap.

The spectrum uses a 1,024-sample periodic Hann window at 44.1 kHz, zero padding at the ends and a linear frequency scale through approximately 5 kHz. Color maps bin amplitude from −75 to 0 dBFS with sinusoidal amplitude normalization. This is a view of the generated waveform. It does not estimate formants from recorded speech.

## Airway in 3D

Choose **Airway in 3D** in the list at the top left. It is offered for the vocal tract, the generated score, and the score editor. Drag the picture to turn it, or select it and use the arrow keys. On a touch screen, start with a sideways drag, since an upward one scrolls the page. **Side**, **Front**, **Top**, and **Angled** are fixed views. **Slice** moves the outlined cross section along the wall and draws it below at true proportions. The view follows playback like the others.

The model has no measured widths. It has a gap and an area at each place, from the [published formulas](geometry.md#from-gap-to-area), and the view draws a cross section with exactly that area.

- **Pharynx and lips.** The formulas are ellipses, so they state the width.
- **Palate and behind the teeth.** The formulas fit a flat tongue under a fixed roof. The width at each depth is then how fast the area grows with the gap. An area of 1.6 g^1.5 gives an arch 2.4 √t wide at depth t (cm). Behind the teeth the formula has three straight pieces, which gives a stepped roof.
- **Between regions.** Widths blend over the same 8 mm as the areas.

This reading of the formulas is ours. Other shapes have the same areas. Both sides are equal and the tongue has no groove. In sounds such as /l/, air passes beside the tongue. The sound model keeps that opening, but the view draws the tongue as closed. The picture shows the air space, not the tongue, teeth, or head. Dots, trails, and comparison rings lie on the midline and show through the surface. The slice keeps a fixed wall position between two sections, so its numbers can differ slightly from the nearest section in the main drawing.

`node scope/check.cjs` compares the drawn areas with the model in every region. The other experiments and the recording viewer have no areas, so they do not offer the view.

## Integration

MotionData builds arrays of uniformly sampled frames. Motion.set accepts a trial, optional comparison, timing, seek and stop callbacks and an optional mono PCM provider. Motion.follow mirrors the underlying lab playhead. The GL-04 attachment is isolated in scope/posture.js and loaded from gl04/index.html. The attachment handles both held postures and the score engine’s moving geometry. scope/solid.js draws the 3D view and is loaded only on pages whose outlines carry wall positions. Keep generated points, measured coordinates and schematic guides explicitly labeled.
