# Sound in DANCE · integration options

No synthesis engine, speaker file, voice, or recording is bundled. [TaDA](https://www.haskinslaboratories.org/tada) can export controls for Sensimetrics HLSyn, a separate dependency. Keep historical export distinct from acoustic equivalence.

## Classroom preview

[Neil Thapen's Pink Trombone, IMAGINARY distribution](https://github.com/IMAGINARY/pink-trombone#license) provides a browser vocal tract simulation under MIT terms. Retain its original copyright and permission notice if adapting the code. Pin and review a revision and its dependencies before inclusion. Begin with an explicit glottal source and a documented neutral tract. Test a single lip constriction and expose the assumed starting aperture. Label output as an illustrative preview.

## Research comparison

[VocalTractLab's C++ backend](https://github.com/TUD-STKS/VocalTractLabBackend-dev) is GPL-3.0. Evaluate it first as a separate, user-installed application with a documented file export. Review the specific release and any speaker and example files before redistribution. A distributed combined program incorporating GPL code would need to satisfy applicable GPL terms. The MIT notice on DANCE alone would not suffice.

## What must be modeled first

Closure displacement cannot determine an airway area function. Two task coordinates leave tongue shape, palate geometry, velum, glottal state, and pressure unspecified. Preserve explicit assumptions for each and distinguish fixed settings from predictions. Test geometry, closure and release timing, acoustic landmarks, and repeatability on Windows, macOS, Linux, and supported browsers before drawing conclusions about speech. No synthesis output should be used to validate the controller that generated its own inputs.
