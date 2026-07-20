## 1. Specification

- [x] 1.1 Define accuracy baseline, metrics, candidate range, confidence states, and leakage rules.
- [x] 1.2 Add technical design and risk controls.

## 2. Tests First

- [x] 2.1 Add failing tests for 12-shichen daily feature aggregation and candidate boundaries.
- [x] 2.2 Add failing tests for peak selection, calibration, walk-forward metrics, and confidence gates.
- [x] 2.3 Add failing tests for Hook/UI integration states.

## 3. Implementation

- [x] 3.1 Extract reusable cycle indicators and daily feature aggregation.
- [x] 3.2 Implement Qimen-first prediction, calibration, and walk-forward backtest.
- [x] 3.3 Rewire the Hook/App data flow to use period events instead of AI dates.
- [x] 3.4 Update the existing card with predicted date, range, evidence, and confidence status.

## 4. Verification And Cleanup

- [x] 4.1 Run focused tests and confirm the new tests pass.
- [x] 4.2 Run full tests, typecheck, lint, build, and OpenSpec strict validation.
- [x] 4.3 Check formatting and file budgets for new or rewritten files; remove obsolete code/imports.
- [x] 4.4 Synchronize task checkboxes and documentation with verified results.

Verification notes:

- Repository-wide Prettier still reports 87 pre-existing files; every new or rewritten file in this change passes Prettier.
- ESLint exits successfully with one pre-existing `useAiPrediction.ts` dependency warning.
- Browser discovery returned no available browser, so visual screenshot QA is blocked by the local browser runtime; component behavior is covered by tests.
