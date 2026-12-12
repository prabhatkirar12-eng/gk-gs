# Security Specification: Parmar GK/GS Multi-User Progress

## 1. Data Invariants
1. **Identity Isolation**: Every user profile (`/users/{userId}/private/profile`) and progress document (`/users/{userId}/progress/{seriesId}`) belongs strictly to `request.auth.uid == userId`.
2. **Email Verification Gate**: All writes (`create`, `update`, `delete`) require `request.auth.token.email_verified == true`.
3. **Bounded Payloads**:
   - `uid`: string, 1..128 chars, `^[a-zA-Z0-9_\-]+$`
   - `displayName`: string, 1..120 chars
   - `email`: string, 3..254 chars
   - `photoURL` (optional): string, 0..512 chars
   - `completedLectures`: list of integers 1..34, max 34 entries
   - `lastOpenedLecture`: int 1..34
   - `lastSlideByLecture`: map, max 34 entries
4. **Immutable Ownership & Temporal Integrity**:
   - `uid` and `createdAt` cannot change after creation.
   - `createdAt == request.time` on create; `updatedAt == request.time` on create and update.

## 2. Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: Read `/users/u1/private/profile` with `auth = null`.
2. **Cross-User PII Read**: Read `/users/u1/private/profile` while authenticated as `u2`.
3. **Cross-User Progress Write**: Write `/users/u1/progress/ntpc_2026_27` while authenticated as `u2`.
4. **Unverified Email Spoof**: Create `/users/u1/private/profile` with `email_verified: false`.
5. **Shadow / Ghost Field Injection**: Create `/users/u1/progress/ntpc_2026_27` adding `{ isAdmin: true }`.
6. **Identity Spoofing on Create**: Create `/users/u1/progress/ntpc_2026_27` with `uid: "u2"` while authenticated as `u1`.
7. **Owner Mutation on Update**: Update `/users/u1/progress/ntpc_2026_27` changing `uid` to `"u2"`.
8. **Client Timestamp Forgery**: Create `/users/u1/progress/ntpc_2026_27` with client timestamp instead of `request.time`.
9. **CreatedAt Tampering on Update**: Update `/users/u1/progress/ntpc_2026_27` modifying `createdAt`.
10. **Path ID Poisoning**: Write `/users/bad$id!/progress/ntpc_2026_27` or >128 char path ID.
11. **Array Exhaustion**: Create progress with `completedLectures` length `> 34` or non-integer element.
12. **Blanket List Query**: List `/users/u1/progress` as `u2` or list `/users/u1/private` as any user.
