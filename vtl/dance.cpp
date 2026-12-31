// Runs the acoustic core of VocalTractLab on areas that DANCE supplies.
// The loop follows Synthesizer::add in VocalTractLab's backend API 2.4.2, Copyright (C) 2020 Peter Birkholz, GPL-3.0-or-later.
// DANCE changes (2026): areas come one frame per ms, no speaker file is read, and frames can also carry a change of volume,
// the stiffness of the walls, and the pressure in the pocket of a click. See docs/vocaltractlab.md.
// This file is free software under the GNU General Public License, version 3 or later. It comes without any warranty.
#include "VocalTractLabBackend/TdsModel.h"
#include "VocalTractLabBackend/Tube.h"
#include "VocalTractLabBackend/GeometricGlottis.h"
#include "VocalTractLabBackend/IirFilter.h"
#include "VocalTractLabBackend/Constants.h"
#include <cmath>
#include <memory>

static const int N = Tube::NUM_PHARYNX_MOUTH_SECTIONS;
// One frame: N areas (cm2), then these. audio/vtl.js writes them in the same order.
enum { HZ = N, LUNG, LOWER, UPPER, CHINK, SWING, PORT, SIDES, FLOW, STIFF, TEETH, STRIDE };

extern "C" int vtl_stride() { return STRIDE; }

// Writes (frames-1)*44.1 samples. `lead` is the time in ms that the first frame is held before the sound starts, so that
// pressure can build. `pressure` receives the pressure just above the glottis for each frame, in dPa.
// Returns 0, or 1 when the result is not finite.
extern "C" int vtl_render(int frames, const double *in, const double *length, const int *articulator, int holds,
                          const double *hold, double lead, int samples, float *out, float *pressure) {
  // The model is large, so it does not go on the stack.
  std::unique_ptr<TdsModel> model(new TdsModel());
  GeometricGlottis folds;
  Tube tube;
  IirFilter smooth;
  smooth.createChebyshev(SYNTHETIC_SPEECH_BANDWIDTH_HZ / (double)SAMPLING_RATE, false, 8);
  Tube::Articulator part[N];
  for (int i = 0; i < N; i++) part[i] = (Tube::Articulator)articulator[i];
  double stiffness = Tube::STANDARD_WALL_STIFFNESS_CGS, before = 0, f[STRIDE], wide[2], long_[2], p[4], mouth, nose, skin;
  const int start = -(int)lround(lead * SAMPLING_RATE / 1000);
  for (int k = start; k < samples; k++) {
    const double ms = k > 0 ? 1000.0 * k / SAMPLING_RATE : 0;
    const int j = std::min(frames - 2, (int)ms);
    const double u = std::min(1.0, ms - j), *a = in + j * STRIDE, *b = a + STRIDE;
    for (int i = 0; i < STRIDE; i++) f[i] = a[i] + u * (b[i] - a[i]);
    // Lungs fill in the first half of the lead.
    if (k < 0) f[LUNG] *= std::min(1.0, 2.0 * (k - start) / -start);
    tube.setPharynxMouthGeometry(length, f, part, f[TEETH], f[SIDES]);
    tube.setVelumOpening(f[PORT]);
    for (int i = 0; i < N; i++) tube.pharynxMouthSection[i].wallStiffness_cgs = stiffness * f[STIFF];
    auto &c = folds.controlParam;
    c[GeometricGlottis::FREQUENCY].x = f[HZ];
    c[GeometricGlottis::PRESSURE].x = f[LUNG];
    c[GeometricGlottis::LOWER_END_X].x = f[LOWER];
    c[GeometricGlottis::UPPER_END_X].x = f[UPPER];
    c[GeometricGlottis::CHINK_AREA].x = f[CHINK];
    c[GeometricGlottis::RELATIVE_AMPLITUDE].x = f[SWING];
    c[GeometricGlottis::DOUBLE_PULSING].x = 0;
    c[GeometricGlottis::FLUTTER].x = 0;
    folds.calcGeometry();
    folds.getTubeData(long_, wide);
    tube.setGlottisGeometry(long_, wide);
    tube.setAspirationStrength(folds.getAspirationStrength_dB());
        // VocalTractLab slows fast changes of narrow areas. A click opens faster than that, so it is left alone.
    bool click = false;
    for (int h = 0; h < holds; h++) click |= hold[5 * h + 4] < 0 && ms > hold[5 * h] && ms < hold[5 * h + 1] + 40;
    model->setTube(&tube, model->getSampleIndex() > 0 && !click);
    // A volume that shrinks pushes air out just above the glottis.
    model->setFlowSource(f[FLOW], Tube::FIRST_PHARYNX_SECTION + 2);
    model->setPressureSource(f[LUNG], Tube::FIRST_TRACHEA_SECTION);
    // Each hold is {from, to (ms), first and last section, pressure}: thin air in the pocket of a click until its front opens,
    // or pressed air behind an ejective until its release.
    for (int h = 0; h < holds; h++) {
      const double *q = hold + 5 * h, w = (ms - q[0]) / (q[1] - q[0]);
      if (w <= 0 || w >= 1) continue;
      for (int i = (int)q[2]; i <= (int)q[3]; i++) {
        auto &s = model->tubeSection[Tube::FIRST_PHARYNX_SECTION + i];
        s.pressure = q[4] * w * w * (3 - 2 * w);
        s.pressureRate = 0;
      }
    }
    p[0] = model->getSectionPressure(Tube::LAST_TRACHEA_SECTION);
    p[1] = model->getSectionPressure(Tube::LOWER_GLOTTIS_SECTION);
    p[2] = model->getSectionPressure(Tube::UPPER_GLOTTIS_SECTION);
    p[3] = model->getSectionPressure(Tube::FIRST_PHARYNX_SECTION);
    folds.incTime(1.0 / SAMPLING_RATE, p);
    const double flow = model->proceedTimeStep(mouth, nose, skin);
    const double y = smooth.getOutputSample((flow - before) * SAMPLING_RATE) * 1e-7;
    before = flow;
    if (!std::isfinite(y)) return 1;
    if (k >= 0) {
      out[k] = (float)y;
      pressure[(int)ms] = (float)p[3];
    }
  }
  return 0;
}
