# GL-04 · Vocal tract geometry

[Open the experiment](http://dance.cormacleague.com/gl04/). Drag the tongue up and forward, then down and back. Watch where the airway narrows and how the resonances change. Compare each with **Neutral** at the same source frequency. Choose a regional minimum, touch a section of the plot, or move the inspection slider. Increase lip narrowing until the geometric gap reaches zero. Examine the two area columns in the CSV.

## Coordinate conventions, `GL-04/2`

This synthetic tube faces right. The origin is at the glottal end of the outer wall. Positive x points toward the lips, and positive y points down. The outer wall runs vertically for 48 mm, turns through a quarter circle of radius 42 mm, and continues horizontally. Distance s along this wall sets the position of the controls. The inward unit normal is (cos θ, sin θ), with θ = clamp((s − 48)/42, 0, π/2). The default wall is 174.6 mm long. Protrusion adds up to three units of 3.97 mm.

**Tube length follows the midline.** At each grid line the midpoint lies halfway across the gap. Joined midpoints form the midline, whose length depends on posture. In the neutral posture it is 162.0 mm. Mermelstein ([1973](https://doi.org/10.1121/1.1913427), p. 1074) builds the center line the same way, from midpoints of grid lines fixed to the upper jaw.

The sound engine needs whole sections of 350000 / 88200 mm, for an assumed speed of sound of 350 m/s. The section count is the midline length divided by that size, rounded. The tube is therefore within 2 mm of the midline length, an error of about 1% in the resonances. Sections are spread evenly along the midline and numbered from 1 in the UI and files.

## From controls to gap

Let B(u) clamp a scalar to [0,1] and G(c,w) = exp(−0.5((s−c)/w)²). All distances are in mm. Lip weight m = B((s−153)/12). The synthetic neutral gap is

    d = (1−m) [7 + 8 B(s/48) + 3 G(105,23) − 2 G(146,10)] + 9m.

**Jaw.** Place a neutral point at the wall plus d times the normal. Rotate it by the selected opening around the joint at (−27, −100). Project that displacement onto the normal and multiply by B((s−10)/96) to get j. Movement along the airway is dropped. Opening the jaw lowers the front of the mouth and narrows the pharynx.

    tongue = body × G(bodyCenter,16) + tip × G(tipCenter,6) − root × G(42,14) − front × G(120,16)
    signedGap = d + j − (1−m) × tongue − m × lipNarrowing
    gap = max(0, signedGap)

**Joint position.** Mermelstein's jaw turns about a fixed point behind the pharynx wall and above the palate (Fig. 1). For his one speaker the distance from that point to the top of the lower incisors was 11.3 cm (p. 1072). De Boer ([2007](https://ai.vub.ac.be/~bart/papers/deBoerACLCWP2007.pdf)) reimplements the model and lists its region boundaries relative to the joint. The lips begin 11.2 cm in front of it, and the hard palate begins 1.8 cm below it. Placing the joint at (−27, −100) puts those boundaries at s = 157 and 87.6 mm here. The neutral distance to the lower front of the mouth, at s = 153, is then 11.1 cm. The exact coordinates remain our choice.

**Lower tongue positions.** The tongue body center ranges from 60 to 126 mm. Until December 2026 it started at 85 mm, which kept open back vowels out of reach. **Tongue front lowering**, from 0 to 12 mm, was added at the same time. It lowers a broad part of the tongue centered at 120 mm. With the control at zero the equations are the earlier ones. See the [vowel chart](vowels.md#change-to-the-vocal-tract).

**Tongue root.** This is a separate control. Mermelstein instead derives the front of the pharynx from the tongue body and hyoid bone, so raising the body changes the pharynx (p. 1072, Fig. 2). Here the two are independent, and the presets set both.

## From gap to area

With gap g in cm, areas in cm² are

| Region | Wall distance s (mm) | Area |
| --- | --- | --- |
| Pharynx | below 67.7 | ellipse, π/4 × g × (1.5 to 3.0), width rising linearly with s |
| Soft palate | 67.7 to 87.6 | 2 g^1.5 |
| Hard palate | 87.6 to 142 | 1.6 g^1.5 |
| Behind the teeth | 142 to 157 | 1.5g below 0.5; 0.75 + 3(g − 0.5) below 2; then 5.25 + 5(g − 2) |
| Lips | above 157 | ellipse, π/4 × g × (2 + 1.5(g − protrusion)), width at least 0.5 |

The formulas are Mermelstein's (1973, p. 1074), checked against the paper. He based them on measurements by Heinz & Stevens (1964) and Ladefoged et al. (1971). Neighboring formulas blend linearly over 8 mm, and the lip width has a minimum. Both are our choices. The numbers describe other speakers, not anyone measured here.

Two of his steps are left out. He multiplies each area by the cosine of the angle between the center line and the grid line's normal, which would move the resonances of our presets by about 2% or less. He also extends the lips with a short horn to represent sound radiating outward.

The view shows the airway between the wall and the point at distance gap along the normal. Decorative outlines do not enter the calculation. The minimum signed gap at s from 20 to 71, to 131, to 155, and beyond identifies the pharynx, tongue body, tongue tip, and lip constrictions. Ties use the first section. Sections are about 4 mm long, so a narrow tongue tip contact can fall between two section centers. The surface is therefore also checked every 0.5 mm along the wall. If a contact contains no section center, the section holding its tightest point takes the gap, area, and wall position of that point. All other sections are unchanged. Before this rule, a tip raised 13 mm with the tongue body raised 8 mm showed a 0.29 mm opening where the surfaces overlap by 0.06 mm. Without contact, a minimum can still read up to about 0.6 mm too wide. Negative signed gaps flag geometric overlap. Clipping the gap does not simulate tissue compression.

## Resonances

The page lists the first three resonances of the acoustic tube, closed at the glottis and open at the lips, with no energy loss, no wall vibration, and no lip end correction. Treat them as approximate formants. The sound engine adds losses, which move the first two peaks by less than 8% in the presets.

| Reference posture | First two resonances (Hz) |
| --- | --- |
| Neutral | 586, 1776 |
| High front | 320, 2275 |
| High back | 361, 936 |
| Low back | 687, 1313 |
| Tip constriction | 387, 1737 |
| Rounded lips | 296, 1501 |

These postures are in `gl04/geometry.js` and have no buttons on the page. It opens with High front. They were adjusted by hand and by search toward familiar vowel regions. Agreement with vowel charts is therefore not evidence for the model. A search over all controls reached within 4% of [average male values](https://www.cs.princeton.edu/courses/archive/spr99/cs325/formants.html) for the vowels in *beet*, *bat*, *father*, *bought*, and *boot*, some at the ends of the slider ranges.

## Changes from `GL-04/1`

The first version measured length along the outer wall, turned the jaw about a point inside the airway, treated every section as a circle, and gave no control of the pharynx. **Rounded lips** left an opening of about 3 mm². It is now about 38 mm². Files saved by the first version still open, with the tongue root at zero and a notice. Their gaps, areas, and sound differ from the original.

## Limits and export

Neither the dimensions nor the postures were estimated from a speaker. Each held posture lasts 900 ms. [Words from the score engine](tract-link.md) move the same tract. The acoustic area has a floor of 0.2 mm², so the model cannot produce a true seal. CSV includes midline and wall distances and both geometric and acoustic areas. JSON stores the posture, selected section, and audio settings. See [sound](synthesis.md) for the synthesis procedure. The static model is independent of the reduced mappings in GL-02 and GL-03.

[tests/acoustics.cjs](../tests/acoustics.cjs) checks tube theory, the synthesized spectrum against a separate frequency-domain solution, F0, the area formulas by hand, and the direction of jaw and tongue root movement.

## Raised lip or tongue tip

The consonant chart can also pass `edge` and `edgeAt`. They raise the lower outline by `edge` mm around the wall position `edgeAt`, in a bump about 4 mm wide. This brings the lower lip or the tongue tip up to the upper teeth. Without them the shape is unchanged.
