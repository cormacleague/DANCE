# Sound in DANCE · PT-oral/1

The three browser labs synthesize a voiced preview locally. No recording, trained voice, or external service is required. Press **Play trial**, compare with the second button, and select **Trial WAV** to save the current trial. F0 is adjustable and saved with the JSON settings. Earlier run files default to 135 Hz.

## Origin and modifications

[PT-oral/1](../audio/engine.js) adapts the normalized Liljencrants–Fant source and oral waveguide of [Pink Trombone 1.1 by Neil Thapen](https://github.com/IMAGINARY/pink-trombone/blob/dd2e9447e1e101139aa37a949dd1e6f2ba0842b6/index.html). The original copyright and MIT permission notice appear in the engine file. No vendor scripts, noise library, or upstream interface are included.

DANCE fixes Rd at 1.2, uses constant F0, and removes the nasal branch, random modulation, turbulence, and release transients. The waveguide runs twice per 44.1 kHz sample. Adjacent areas A and B give reflection (A−B)/(A+B), with glottal reflection 0.75, lip reflection −0.85, and propagation factor 0.999. Areas interpolate linearly between 1 ms frames. We average the two lip outputs, block DC, apply a fixed soft limiter, and taper the first and last 10 ms. WAV export uses the same signal as playback, quantized to 16-bit mono. The screen cursor follows the audio clock on dynamic trials. Device output latency may shift perceived synchrony.

## Area inputs

- **GL-02.** Trial and reference use the same duration on the displayed time axis. Lip closure drives a narrowing at the end of a 44-section tube. The quarter-speed animation remains silent.
- **GL-03.** The comparison sets onset lag to zero and preserves duration and cost. Absolute tip elevation and total lip closure drive sound. Changing jaw cost changes the allocation while leaving the waveform invariant.
- **GL-04.** The [geometry calculation](geometry.md) supplies a held posture and its assumed areas directly. The comparison uses a neutral posture with no protrusion. A [word from the score engine](tract-link.md) supplies one set of areas per millisecond instead.

For GL-02 and GL-03, use zero-based section i, resting diameter d of 6 mm for i < 7, 11 mm for i < 12 after that, and 15 mm elsewhere. Define m = clamp((i−38)/3,0,1). Effective diameter in mm is

    max(0.5, (1−m)d + m(6−lipClosure) − 3.65 × tipElevation × exp(−0.5((i−33)/2.3)²)).

Tip elevation is zero in GL-02. The 6 mm starting lip aperture and tongue scaling are illustrative. GL-02 and GL-03 assume circular areas. GL-04 uses [published formulas for each region](geometry.md#from-gap-to-area). The smallest acoustic area in every lab is that of a circle 0.5 mm across. Do not interpret these sounds as calibrated phones, complete closures, aerodynamic release, VOT predictions, or evidence for the controller. No equivalence to Pink Trombone, TaDA, or HLSyn output has been established.

## Research comparison

[VocalTractLab's C++ backend](https://github.com/TUD-STKS/VocalTractLabBackend-dev) is GPL-3.0. Evaluate it first as a separate, user-installed application with a documented file export. Review the specific release and any speaker and example files before redistribution. A distributed combined program incorporating GPL code would need to satisfy applicable GPL terms. The MIT notice on DANCE alone would not suffice.

## Before research use

Closure displacement cannot determine an airway area function. Two task coordinates leave tongue shape, palate geometry, velum, glottal state, and pressure unspecified. Preserve explicit assumptions for each and distinguish fixed settings from predictions. Test geometry, closure and release timing, acoustic landmarks, and repeatability on Windows, macOS, Linux, and supported browsers before drawing conclusions about speech. No synthesis output should be used to validate the controller that generated its own inputs.
