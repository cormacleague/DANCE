# Themes

The theme menu is at the bottom right of every page. It lists six standard themes, a divider, and two high-contrast themes.

| Name | Id | Look |
|---|---|---|
| Alpine Slate (default) | `default` | Cool gray around white plots |
| Aqua Splash | `aqua` | Light aqua |
| Coastal Dune | `warm` | Warm paper and sea green |
| Desert Sage | `sage` | Sage with plum accents |
| Red Earth | `earth` | Sandstone and desert sky |
| Spectral Reef | `dark` | Deep teal with bright traces |
| High Contrast Light | `contrast` | White, with dark traces |
| High Contrast Dark | `contrast-dark` | Pure black, with bright traces |

Alpine Slate, Coastal Dune, Spectral Reef, and High Contrast Light were called Cool Slate, Warm Light, Dark Lab, and High Contrast. Their ids did not change, so a saved choice still works.

## The high-contrast themes

They are for low vision, classroom projection, and conference talks. Compared with the standard themes they have:

- traces and outlines about 1.3 to 1.8 times as thick, and markers about 1.2 to 1.5 times as large
- bold axis labels and readouts in black or white
- a 2-pixel border on every control, and a clear ring on selected controls and gestures
- a 4-pixel focus outline in a color used for nothing else
- a gray spectrogram, black on white or white on black

`theme.css` holds the colors and `contrast.css` holds the rest. The movement viewer has its own shadow root, so `scope/view.js` loads `contrast.css` again. Two canvases, in Phrase boundaries and the viewer's spectrogram, redraw when the theme changes. Everything else changes by style alone, so a switch does not reset a simulation.

## Checks

`node tests/themes.cjs` reads the colors from `theme.css` and requires:

- text at 4.5:1 or more in every theme
- in both high-contrast themes, text and the five track colors at 7:1, sensor colors at 4.5:1, and grid lines at 3:1 ([WCAG 2.2](https://www.w3.org/TR/WCAG22/) contrast ratios)
- track and sensor colors at least 8 apart in OKLab (times 100), in normal vision and in simulated protan, deutan, and tritan color blindness ([Machado et al., 2009](https://doi.org/10.1109/TVCG.2009.113)). The limit of 8 is our choice.

The browser tests cover the menu, the saved choice, and live switching. These checks are calculations. No one with low vision or color blindness has tried the themes, and they have not been checked on a projector.

On white, a color cannot be a bright red, reach 7:1, and stay apart from dark green in simulated color blindness. The red track in High Contrast Light is therefore a dark maroon.
