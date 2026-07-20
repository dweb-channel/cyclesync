## 1. Specification

- [x] 1.1 Record the rolling-target defect and conditional reforecast behavior.
- [x] 1.2 Define leakage rules, fallback behavior, and unchanged validation policy.

## 2. Tests First

- [x] 2.1 Add tests for conditional cycle length and stable initial forecasts.
- [x] 2.2 Add tests for late reforecast mode and future candidate bounds.
- [x] 2.3 Add component tests for the late-reforecast label and metrics.

## 3. Implementation

- [x] 3.1 Remove current-day truncation from initial prediction.
- [x] 3.2 Implement conditional late-cycle center and walk-forward metrics.
- [x] 3.3 Surface mode-specific evidence in the existing card.

## 4. Verification And Cleanup

- [x] 4.1 Re-run manual-data initial and late-cycle audits.
- [x] 4.2 Run all tests, typecheck/build, lint, formatting, and OpenSpec validation.
- [x] 4.3 Delete experimental scripts and synchronize documentation/tasks.
