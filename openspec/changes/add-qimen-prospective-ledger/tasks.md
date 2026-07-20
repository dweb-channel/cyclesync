## 1. Specification

- [x] 1.1 Define immutable snapshot identity and local persistence.
- [x] 1.2 Define automatic settlement, backfill exclusion, and dataset cleanup.

## 2. Tests First

- [x] 2.1 Add domain tests for initial/late identity and immutable recording.
- [x] 2.2 Add settlement tests for eligible, backfilled, and still-pending snapshots.
- [x] 2.3 Add hook tests for recording predictions and isolating storage failures.

## 3. Implementation

- [x] 3.1 Add a versioned Qimen prediction result and ledger domain model.
- [x] 3.2 Add IndexedDB v2 storage with localStorage fallback.
- [x] 3.3 Record and settle snapshots from the Qimen analysis hook.
- [x] 3.4 Clear the ledger when the complete event dataset is imported or reset.

## 4. Documentation And Verification

- [x] 4.1 Document the prospective acceptance boundary and privacy behavior.
- [x] 4.2 Run focused and full tests, typecheck, build, lint, scoped formatting, OpenSpec validation, and diff checks.
