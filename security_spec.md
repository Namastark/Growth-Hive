# Growth Hive Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict PII Isolation**: All documents in `/submissions/{submissionId}` contain applicant PII (email, phone, revenue, margin). Public users may ONLY `create` a strictly validated new submission; `get`, `list`, `update`, and `delete` are strictly restricted to verified studio administrators (`request.auth.token.email_verified == true` and authorized admin identity).
2. **Initial State Integrity**: Newly created submissions MUST start with `status == 'New'`, `operatorNotes == ''`, `emailHistoryCount == 0`, `lastEmailedAt == ''`, `lastEmailTemplate == ''`, and server-enforced timestamps (`createdAt == request.time`, `updatedAt == request.time`).
3. **Immutable Audit Fields**: After creation, `refCode`, `type`, and `createdAt` can never be mutated.
4. **Master Gate on Subcollections**: `/submissions/{submissionId}/emailLogs/{logId}` requires parent submission existence (`exists(...)`), valid IDs, matching `submissionId`, verified admin identity, and append-only immutability (`update: if false`).
5. **Admin-Only Studio Settings**: `/helm_settings/{settingId}` is completely unreadable and unwritable to anyone other than verified studio admins, with `list` explicitly disabled.
6. **Zero `get()`/`exists()` inside `allow list`**: Collection `list` queries use purely token-verified admin identity (`isBootstrappedAdmin()`) to avoid O(n) read amplification.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated PII Read**: Unauthenticated `get` or `list` on `/submissions` -> MUST return `PERMISSION_DENIED`.
2. **Non-Admin Authenticated PII Read**: Signed-in Google user with `other@example.com` attempting `get`/`list` on `/submissions` -> MUST return `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoofing**: Token with `email: 'namastark@gmail.com'` and `email_verified: false` attempting `list` or `get` -> MUST return `PERMISSION_DENIED`.
4. **Shadow Field Injection on Create**: Public `create` on `/submissions/sub-1` including undeclared field `isApproved: true` -> MUST return `PERMISSION_DENIED`.
5. **Status Spoofing on Create**: Public `create` on `/submissions/sub-2` with `status: 'Onboarding'` instead of `'New'` -> MUST return `PERMISSION_DENIED`.
6. **Client Timestamp Forgery**: Public `create` with client-supplied past timestamp (`createdAt != request.time`) -> MUST return `PERMISSION_DENIED`.
7. **ID Poisoning**: Public `create` on `/submissions/bad..id$with#chars` or 200-char ID -> MUST return `PERMISSION_DENIED`.
8. **Resource Exhaustion / Oversized Message**: Public `create` with 10,000-char `message` (> 4000 limit) -> MUST return `PERMISSION_DENIED`.
9. **Unbounded Array Abuse**: Public `create` with 25 items in `requiredSupport` (> 10 limit) -> MUST return `PERMISSION_DENIED`.
10. **Immutable Field Tampering**: Admin `update` changing `refCode` or `createdAt` -> MUST return `PERMISSION_DENIED`.
11. **Orphaned EmailLog Write**: Admin `create` on `/submissions/nonexistent-id/emailLogs/log-1` -> MUST return `PERMISSION_DENIED`.
12. **Public Settings Tampering**: Unauthenticated or non-admin `get`/`update` on `/helm_settings/global` -> MUST return `PERMISSION_DENIED`.
