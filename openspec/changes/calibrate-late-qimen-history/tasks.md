## 1. Specification

- [x] 1.1 Define late-only calibration examples and leakage boundaries.
- [x] 1.2 Preserve initial behavior and version prospective snapshots.

## 2. Tests First

- [x] 2.1 Add tests that late calibration includes only previously missed predictions.
- [x] 2.2 Add tests that each example uses only its earlier training history.
- [x] 2.3 Add tests that late prediction consumes late-specific examples and v4 is emitted.

## 3. Implementation

- [x] 3.1 Build late-specific calibration examples from nested historical folds.
- [x] 3.2 Use late-specific weights in live reforecast and outer late backtests.
- [x] 3.3 Bump the immutable prediction model version to v4.

## 4. Verification And Cleanup

- [x] 4.1 Re-run exact manual-data initial and late-cycle audits.
- [x] 4.2 Synchronize accuracy and versioning documentation.
- [x] 4.3 Delete experimental scripts and run all quality gates.
