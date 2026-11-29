# Place2Sheet Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Global Default Deny**: Any path not explicitly matched (`/users/{userId}`, `/savedSearches/{searchId}`, `/searchHistory/{historyId}`, `/workspaces/{workspaceId}`, `/admins/{adminId}`) is strictly denied for all reads and writes.
2. **Verified Identity Requirement**: All write operations require an authenticated user (`request.auth != null`) with a verified email (`request.auth.token.email_verified == true`).
3. **Path Variable Hardening (`isValidId`)**: All single-document operations (`get`, `create`, `update`, `delete`) validate document IDs against `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
4. **PII Isolation**: `/users/{userId}` contains user email and profile data; `get` and `list` are strictly restricted to the document owner (`request.auth.uid == userId`) or a verified admin. Blanket `isSignedIn()` reads are forbidden.
5. **Query Enforcer on List Operations**: Every `allow list` rule on `/savedSearches`, `/searchHistory`, and `/workspaces` explicitly enforces `resource.data.userId == request.auth.uid` (or `isAdmin()`), preventing unauthorized cross-tenant query scraping without using `get()` or `exists()` inside `list`.
6. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on creation and remain immutable on update. `updatedAt` on `/workspaces/{workspaceId}` must equal `request.time` on update. `userId` and `uid` are strictly immutable across all updates.
7. **Total Array Guarding**: `placeIds` in `/workspaces/{workspaceId}` is bounded to `size() <= 20`, and if non-empty, `placeIds[0] is string && placeIds[0].size() <= 128`.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Payload 1 (Identity Spoofing on User Create)**: Authenticated user `uid_A` attempts to create `/users/uid_B` or set `uid: "uid_B"`. -> `PERMISSION_DENIED`
2. **Payload 2 (Unverified Email Write)**: User with `email_verified: false` attempts to create a `savedSearches` document. -> `PERMISSION_DENIED`
3. **Payload 3 (Shadow Field Injection on Create)**: User sends valid `SavedSearch` fields plus `{ "isVerifiedAdmin": true }`. Rejected by `data.keys().hasOnly(...)`. -> `PERMISSION_DENIED`
4. **Payload 4 (Shadow Field / Privilege Escalation on User Update)**: User attempts to update `email` or inject `role: "admin"` on `/users/{userId}`. Rejected by `affectedKeys().hasOnly(['name', 'plan', 'searchesThisMonth'])`. -> `PERMISSION_DENIED`
5. **Payload 5 (PII Blanket Read Attack)**: Authenticated user `uid_A` attempts `get(/users/uid_B)`. Rejected by owner check. -> `PERMISSION_DENIED`
6. **Payload 6 (Cross-Tenant List Scraping)**: Authenticated user `uid_A` runs an unconstrained `list` query on `/savedSearches` without filtering `userId == uid_A`. Rejected by `resource.data.userId == request.auth.uid`. -> `PERMISSION_DENIED`
7. **Payload 7 (Denial-of-Wallet String Bomb)**: Attacker sends a 50KB `notes` field to `/workspaces/{workspaceId}`. Rejected by `data.notes.size() <= 2000`. -> `PERMISSION_DENIED`
8. **Payload 8 (ID Poisoning Attack)**: Attacker attempts to create a document with ID containing spaces or special characters (`bad$id!`). Rejected by `isValidId()`. -> `PERMISSION_DENIED`
9. **Payload 9 (Timestamp Forgery on Create)**: Attacker provides a past or future timestamp instead of `request.time` for `createdAt`. Rejected by `incoming().createdAt == request.time`. -> `PERMISSION_DENIED`
10. **Payload 10 (Immortal Field Mutation)**: User updates a workspace and attempts to mutate `createdAt` or `userId`. Rejected by immutability guards. -> `PERMISSION_DENIED`
11. **Payload 11 (Unbounded Array Injection)**: User attempts to write 100 items into `workspace.placeIds` or non-string elements at index 0. Rejected by `placeIds.size() <= 20`. -> `PERMISSION_DENIED`
12. **Payload 12 (Value Poisoning on Update)**: User updates an allowed key (`searchesThisMonth`) on `/users/{userId}` with a string `"9999"` or negative number. Rejected because `isValidUser(incoming())` wraps the entire update block. -> `PERMISSION_DENIED`
