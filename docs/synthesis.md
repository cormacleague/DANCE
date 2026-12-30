# Sound in DANCE · PT-oral/1

The browser experiments synthesize their sound locally. Most play a voiced preview. The consonant chart and the vocal tract page add noise. No recording, trained voice, or external service is required. Press **Play trial**, compare with the second button, and select **Trial WAV** to save the current trial. F0 is adjustable and saved with the JSON settings. Earlier run files default to 135 Hz.

## Origin and modifications

[PT-oral/1](../audio/engine.js) adapts the normalized Liljencrants–Fant source and oral waveguide of [Pink Trombone 1.1 by Neil Thapen](https://github.com/IMAGINARY/pink-trombone/blob/dd2e9447e1e101139aa37a949dd1e6f2ba0842b6/index.html). The original copyright and MIT permission notice appear in the engine file. No vendor scripts, noise library, or upstream interface are included.

DANCE fixes Rd at 1.2, uses constant F0 unless a score has a [pitch gesture](pitch.md), and removes random modulation and release transients. The nasal branch and turbulence are off except in the [consonant chart](consonants.md) and in [scores that move the vocal tract](tract-link.md#airflow-and-sound), described below. The waveguide runs twice per 44.1 kHz sample. Adjacent areas A and B give reflection (A−B)/(A+B), with glottal reflection 0.75, lip reflection −0.85, and propagation factor 0.999. Areas interpolate linearly between 1 ms frames. We average the two lip outputs, block DC, apply a fixed soft limiter, and taper the first and last 10 ms. WAV export uses the same signal as playback, quantized to 16-bit mono. The screen cursor follows the audio clock on dynamic trials. Device output latency may shift perceived synchrony.

## Noise and voicing

The consonant chart and the vocal tract page also pass three levels per millisecond: voicing, breath, and hiss. Voicing scales the glottal source. Breath enters at the glottis and hiss just in front of the narrowest section. For sibilants it enters at the teeth instead, as a pressure source with a flat spectrum. In a score, this applies only while a sibilant lasts. An optional level lets voicing be heard through the walls below 250 Hz while the mouth is shut. A click adds one short pulse where its front closure opens, less than 2 ms long. Like the voice source, it enters as the rate of change of flow. Both noises are white noise from a fixed seed, through a band-pass filter with Q 0.5 at 500 Hz (breath) or 1000 Hz (hiss), so repeated runs are identical. All other pages pass no levels, and their sound is unchanged. Levels come from estimated air pressure, not from this engine.

Nasal consonants also pass the area of the opening to the nose. The nose joins the mouth at section 17 and has 29 sections, with [measured dimensions](consonants.md#how-it-works). Four sinuses are Helmholtz resonators (a volume of air behind a narrow neck) solved with the trapezoidal rule. At each joint, pressure is shared and flow is conserved. The waves are of flow, so each tube takes its area times the shared pressure. If the opening stays shut, the output is identical to the engine without a nose. The mouth and nose outputs are added.

## Area inputs

- **GL-02.** Trial and reference use the same duration on the displayed time axis. Lip closure drives a narrowing at the end of a tube sampled at the neutral midline stations. The quarter-speed animation remains silent.
- **GL-03.** Play trial uses the always-controlled trace. Released uses the same score with inactive rows removed. Jaw cost alone leaves the always-controlled task trajectories unchanged. This invariance need not hold for the released controller.
- **GL-04.** The [geometry calculation](geometry.md) supplies a held posture and its assumed areas directly. The comparison uses a neutral posture with no protrusion. A [word from the score engine](tract-link.md) supplies one set of areas per millisecond instead.

GL-02 and GL-03 use the same GL-04 area conversion and a fixed carrier posture with 3 mm of lip narrowing and 9 mm of tip raising relative to neutral. Each additional mm of lip displacement reduces the final gap by 1 mm. Absolute tip displacement modulates a 6 mm standard deviation Gaussian centered at 145 mm, with unit peak gain instead of the earlier factor 3.65. GL-02 adds no tip motion. A reference frame is shared across controllers. There is no calibrated inverse mapping from observed jaw position to joint angle. The two task coordinates drive the geometry, without adding jaw displacement a second time.

There is no lip radiation differentiator. The minimum acoustic area (a 0.5 mm diameter circle) prevents seals. Losses are frequency independent. A uniform 44-section tube gives approximately 177 Hz half-power bandwidth for its first three modes. Do not generalize this figure to nonuniform shapes. These sounds are not evidence about voice onset, nasality, or frication in speakers, or of acoustic equivalence to TaDA.

## Research comparison

[VocalTractLab's C++ backend](https://github.com/TUD-STKS/VocalTractLabBackend-dev) is GPL-3.0. Evaluate it first as a separate, user-installed application with a documented file export. Review the specific release and any speaker and example files before redistribution. DANCE is also under GPL-3.0, but speaker and example files can carry their own terms.

## Before research use

Closure displacement cannot determine an airway area function. Two task coordinates leave tongue shape, palate geometry, velum, glottal state, and pressure unspecified. Preserve explicit assumptions for each and distinguish fixed settings from predictions. Test geometry, closure and release timing, acoustic landmarks, and repeatability on Windows, macOS, Linux, and supported browsers before drawing conclusions about speech. No synthesis output should be used to validate the controller that generated its own inputs.
