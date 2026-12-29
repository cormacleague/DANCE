# Independent review request

Read the README first. In one sentence, state what you think DANCE predicts. Then inspect the implementation and report where that first impression was inaccurate.

1. Reproduce both checks from a clean checkout. Record the revision, OS, compiler, Python, NumPy, SciPy, and Node versions. Distinguish executed tests from code inspection.
2. Derive the allocation from the constrained problem independently. Find a counterexample to constant shares, or specify exactly which assumptions force them. Which additional sensor would discriminate candidate models?
3. Check the timing law against the primary paper. Derive the default event times independently or integrate the clock numerically. Test zero strength, maximum slowing, asymmetric placement, and the instant of release. Check the difference between a gesture offset and peak closure.
4. Try to falsify an empirical claim. Identify any information leaking from the predicted channel into a calibration, timing input, or baseline. Propose a comparison that could fail even if every numerical test passes.
5. Save and reopen a run, compare JSON endpoints with CSV traces, and flag any labels that imply measured anatomy or data. Check citations against primary sources and give page or equation numbers. Flag inaccessible sources as unverified.

For each finding give severity, file and function or section, a reproducible example, expected and observed behavior, and the smallest useful fix or test. Separate implementation bugs, model assumptions, unsupported claims, and usability concerns. Include unresolved questions. Independent reviewers should record their conclusions before seeing other reports.
