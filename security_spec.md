# STYLEMATE AI Security Specification

## 1. Data Invariants
1. Every document lives strictly under `/users/{userId}` and can only be read, listed, created, updated, or deleted by the authenticated owner whose `request.auth.uid == userId` and `request.auth.token.email_verified == true` (for writes).
2. No user can read another user's profile, email, uploaded image metadata, AI recommendations, preferences, collections, saved items, or activity log.
3. Every `id`, `userId`, `imageId`, `collectionId`, and `recommendationId` must match `^[a-zA-Z0-9_\-]+$` with maximum length 128.
4. All creation timestamps (`createdAt`, `uploadedAt`, `savedAt`) and update timestamps (`updatedAt`) must equal `request.time`.
5. Immutable ownership and identity fields (`uid`, `userId`, `id`, `createdAt`) cannot be changed during updates.
6. Saving an item into `/users/{userId}/collections/{collectionId}/items/{itemId}` requires both the parent collection and the referenced recommendation to exist under the same user's path.
7. Every string and array field enforces strict upper length bounds to prevent resource exhaustion attacks.
8. No unexpected shadow keys are permitted on create (`hasOnly`) or update (`affectedKeys().hasOnly`).

## 2. The "Dirty Dozen" Attack Payloads
1. **Cross-User Profile Read**: User B attempts `GET /users/{userA}`. -> Expected: `PERMISSION_DENIED`.
2. **Unverified Email Write**: Auth token has `email_verified: false` writing `/users/{uid}`. -> Expected: `PERMISSION_DENIED`.
3. **Identity Spoofing on Create**: User A writes `/users/{userA}/collections/c1` with `userId: "userB"`. -> Expected: `PERMISSION_DENIED`.
4. **Shadow Field Injection**: User A writes `/users/{userA}/collections/c1` with extra `isAdmin: true`. -> Expected: `PERMISSION_DENIED`.
5. **Poisoned Document ID**: User A writes `/users/{userA}/collections/bad..id!` (invalid characters). -> Expected: `PERMISSION_DENIED`.
6. **Oversized String**: User A writes `/users/{userA}/preferences/default` with `preferredStyle` of 5,000 characters. -> Expected: `PERMISSION_DENIED`.
7. **Forged Timestamp**: User A writes `/users/{userA}/activity/a1` with client-supplied past timestamp. -> Expected: `PERMISSION_DENIED`.
8. **Immutable Owner Mutation**: User A updates `/users/{userA}/collections/c1` changing `userId` to `"other"`. -> Expected: `PERMISSION_DENIED`.
9. **Orphaned Saved Item**: User A writes `/users/{userA}/collections/nonexistent/items/i1`. -> Expected: `PERMISSION_DENIED`.
10. **Invalid Enum Value**: User A writes `/users/{userA}/images/img1` with `imageType: "arbitrary"`. -> Expected: `PERMISSION_DENIED`.
11. **Unbounded Array**: User A writes `/users/{userA}/recommendations/r1` with 25 items in `outfits`. -> Expected: `PERMISSION_DENIED`.
12. **Blanket Collection List by Non-Owner**: User B attempts `LIST /users/{userA}/recommendations`. -> Expected: `PERMISSION_DENIED`.
