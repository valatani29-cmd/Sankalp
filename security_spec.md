# Security Specification — UPSC 2027 Pay-Per-Mock-Test Platform

## 1. Data Invariants
1. A `Student` cannot grant themselves `entitled == true` or `entitlementId` without atomically redeeming a valid, admin-issued `ActivationCode` bound to their `uid` (`existsAfter(/entitlements/$(uid))` + `getAfter(/activation_codes/$(codeHash)).data.status == 'redeemed'`).
2. Every new `Order` must have `amountInr == 199`, `programmeCode == 'UPSC_2027_SINGLE_MOCK'`, a valid `paperId` referencing an existing `test_papers` document, `testNumber` (1–60), `paper` (`'GS' | 'CSAT'`), and `studentUid == request.auth.uid` on creation. (Historical `UPSC_2027_60_MOCKS` / `13999` records remain readable/valid for backward compatibility.)
3. A `Payment` can only be created for an existing `Order` owned by the caller with matching `amountInr == 199`, and only an Admin can mark it `verified` or `rejected`.
4. `ActivationCode` documents are keyed by their 64-char SHA-256 hex digest and bound to the target `paperId` and `studentUid`; listing `activation_codes` is restricted to Admins only, preventing code enumeration.
5. A `TestPass` (`/test_passes/{passId}`) grants exactly **one** mock test entry for its bound `paperId`. It can only be created atomically when redeeming an `'issued'` `ActivationCode` bound to the same `studentUid` and `paperId`, and transitions atomically from `'active'` to `'consumed'` when a `TestAttempt` is created.
6. `Question` documents can only be created, modified, or deleted by Admins; non-admin entitled students may only read `status == 'approved'` questions.
7. `TestAttempt` creation requires an `'active'` `TestPass` belonging to the caller for the exact `paperId`, transitioning that pass to `'consumed'` atomically in the same batch. Timestamps (`startedAt`) must equal `request.time` on creation and remain immutable on update; once `status == 'submitted'` or `'expired'`, a student cannot alter responses.
8. `TestResult` creation requires an atomic update or verified ownership of the corresponding `TestAttempt`.
9. All `list` rules explicitly enforce `resource.data.studentUid == request.auth.uid` or `isAdmin()` (never blanket `isSignedIn()`).
10. PII fields (`email`, `payerName`, `utrNumber`) are isolated to owner-only or admin-only reads.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Self-Entitlement Spoof**: Student creates `/students/{uid}` with `entitled: true` directly.
2. **Ghost Field Shadow Write**: Student creates `/orders/{id}` with extra field `isFree: true`.
3. **Price Tampering**: Student creates `/orders/{id}` with `amountInr: 1` or `10`.
4. **Activation Code Enumeration**: Non-admin runs `list` on `/activation_codes`.
5. **Cross-Student Code Hijack**: Student B attempts `get` or `update` on `/activation_codes/{hash}` where `studentUid == Student A`.
6. **Direct TestPass Minting**: Student creates `/test_passes/{passId}` without an existing `'issued'` activation code transitioning to `'redeemed'` in the same batch.
7. **Free Attempt / Pass Reuse**: Student creates a second `/test_attempts/{attemptId}` referencing a `test_passes/{passId}` whose status is already `'consumed'` or belongs to another `paperId`.
8. **Self-Payment Verification**: Student updates `/payments/{id}` to `status: 'verified'`.
9. **Timer Reset Tampering**: Student updates `/test_attempts/{id}` changing `startedAt` or `durationSeconds`.
10. **Post-Submission Answer Edit**: Student updates `/test_attempts/{id}` after `status == 'submitted'`.
11. **Unverified Admin Email Spoof**: Caller with matching admin email but `email_verified: false` tries to approve a payment.
12. **Draft Question Leak**: Non-admin student attempts to read a `/questions/{id}` with `status == 'draft'`.
