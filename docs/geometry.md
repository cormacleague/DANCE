# GL-04 · Vocal tract geometry

[Open the experiment](https://cormacleague.github.io/DANCE/gl04/). Choose **High front**, then **Tip constriction**. Compare each with **Neutral** at the same source frequency. Choose a regional minimum, touch a section of the plot, or move the inspection slider. Increase lip narrowing until the geometric gap reaches zero. Examine the two area columns in the CSV.

## Coordinate conventions

This synthetic tube faces right. The origin is at the glottal end of the outer wall. Positive x points toward the lips, and positive y points down. The reference wall runs vertically for 48 mm, turns through a quarter circle of radius 42 mm, and continues horizontally. Distance s is arc length along this wall, not along the airway centerline. The inward unit normal is (cos θ, sin θ), with θ = clamp((s − 48)/42, 0, π/2).

Sections have length 350000 / 88200 mm, corresponding to an assumed acoustic speed of 350 m/s at the internal propagation rate. The default 44 sections span about 174.6 mm. Protrusion adds up to three more sections. Centers lie at (i + 0.5) section lengths for zero-based index i. The UI and files number sections from 1.

## From controls to area

Let B(u) clamp a scalar to [0,1] and G(c,w) = exp(−0.5((s−c)/w)²). All distances are in mm. Lip weight m = B((s−153)/12). The synthetic neutral gap is

    d = (1−m) [7 + 8 B(s/48) + 3 G(105,23) − 2 G(146,10)] + 9m.

Place a neutral point at the wall plus d times the normal. Rotate it clockwise in display coordinates around (19, −53) by the selected jaw opening. Project that displacement onto the original normal and multiply by B((s−62)/44) to get j. This simplified jaw contribution drops tangential movement.

    tongue = body × G(bodyCenter,16) + tip × G(tipCenter,6)
    signedGap = d + j − (1−m) × tongue − m × lipNarrowing
    gap = max(0, signedGap)
    area = π × gap² / 4

The view shows the airway between the wall and the point at distance gap along the normal. Decorative outlines do not enter the calculation. The minimum signed gap in sections 19–33, 34–39, and 40 through the end identifies the body, tip, and lip constrictions respectively. Ties use the first section. Negative signed gaps flag geometric overlap. Clipping the gap does not simulate tissue compression.

## Limits and export

The circular cross section is an assumption. Neither the dimensions nor the postures were estimated from a speaker. Each trial is a held posture lasting 900 ms. The acoustic diameter has a 0.5 mm floor, so the model cannot produce a true seal. CSV includes both geometric and acoustic areas. JSON stores the posture, selected section, and audio settings. See [sound](synthesis.md) for the synthesis procedure. The static model is independent of the reduced mappings in GL-02 and GL-03.
