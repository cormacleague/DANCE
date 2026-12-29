# GL-02 · Two gestures around a boundary

Physical time t is the horizontal axis. Score time τ determines when a gesture starts and stops. Both clocks start at zero. A boundary is marked at 140 ms of score time. It can occur later than 140 ms on the physical axis.

Following [Byrd & Saltzman (2003), p. 169, Eq. 4](https://sail.usc.edu/~dbyrd/byrd_saltz_jphon03.pdf#page=21), GL-02 uses dτ/dt = 1 − αP(τ). The raised cosine envelope is a demonstration choice. Inside the half-width w around center c, P = cos²(π(τ−c)/(2w)). Outside, P = 0. Shading shows P even at zero strength. The permitted strength range 0 to 0.8 keeps the mapping strictly increasing. Integrating the reciprocal rate gives a lasting delay of 2w(1/√(1−α) − 1) after the clock returns to normal speed.

Section 5 of the roadmap also proposes dτ/dt = 1/(1+γP(t)). That alternative uses physical time for the envelope. At peak activation and strength 0.5 the implemented rate is 0.5 and the alternative gives 2/3. These parameters are not interchangeable.

The score intervals are [120−D,120) and [160,160+D) ms. Both conditions share D. The code maps endpoints to physical time before applying the exact movement transition in seconds. The inactive interval allows movement back toward neutral. Velocity persists across each event. The 1 ms CSV sampling grid can miss the precise instant of an event. JSON includes the endpoint times.

For jaw cost h, jaw displacement is z/(2h+1). Upper and jaw-relative lower lip displacements each equal h times that value. This algebraic allocation assumes constant costs and a start at rest at zero. GL-02 uses its own scalar calculation, with no general solver for changing costs. The two rectangular gestures and return law are simplifications. The demonstration does not reproduce the full published simulation or measure a speaker's boundary strength.
