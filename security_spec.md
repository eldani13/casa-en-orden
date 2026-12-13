# Security Specification & Payload-First TDD — CASA EN ORDEN

## 1. Data Invariants
1. **Admin-Only Catalog Mutations**: Only verified admins (`isAdmin()` checking `request.auth.token.email_verified == true` and either the bootstrapped owner email or `/admins/$(request.auth.uid)`) can create, update, or delete `products`, `categories`, or `articles`.
2. **Draft Isolation**: Public `get` and `list` on `products` and `articles` are restricted so `draft` items are never readable by non-admins (`resource.data.status != 'draft' || isAdmin()`).
3. **Referential & Temporal Integrity on Clicks**: A `click_events` document can only be created if its `productId` exists in `/products/$(incoming().productId)` and `incoming().createdAt == request.time`.
4. **PII Isolation**: `newsletter_subscribers` and `contact_messages` contain personal emails/names; public visitors may only `create` valid submissions (`consent == true` for newsletter, `status == 'new'` for contact), while `get`, `list`, `update`, and `delete` are strictly locked to `isAdmin()`.
5. **User Favorite Ownership**: Users can only read/write `/users/{userId}/favorites/{productId}` when `request.auth.uid == userId` and `incoming().userId == request.auth.uid` and the referenced product exists.
6. **Strict Keys & No Shadow Fields**: Every collection enforces `keys().hasAll(...) && keys().hasOnly(...)` on `create` and `affectedKeys().hasOnly(...)` + full `isValid...` validation on `update`.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated `create` on `/products/p1` -> `PERMISSION_DENIED`.
2. Signed-in non-admin `create` on `/products/p1` -> `PERMISSION_DENIED`.
3. Admin `create` on `/products/p1` with shadow field `isVerified: true` -> `PERMISSION_DENIED`.
4. Admin `update` on `/products/p1` modifying immutable `publishedAt` -> `PERMISSION_DENIED`.
5. Unauthenticated `list` on `/products` returning `status == 'draft'` documents -> `PERMISSION_DENIED`.
6. Unauthenticated `get` or `list` on `/newsletter_subscribers` -> `PERMISSION_DENIED`.
7. Public `create` on `/newsletter_subscribers/s1` with `consent: false` -> `PERMISSION_DENIED`.
8. Public `create` on `/contact_messages/m1` with `status: 'reviewed'` instead of `'new'` -> `PERMISSION_DENIED`.
9. Public `create` on `/click_events/c1` referencing a nonexistent `productId` -> `PERMISSION_DENIED`.
10. Public `create` on `/click_events/c1` with forged past `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
11. Authenticated user A attempting to write `/users/userB/favorites/p1` -> `PERMISSION_DENIED`.
12. Spoofed admin token with `email_verified: false` attempting `delete` on `/articles/a1` -> `PERMISSION_DENIED`.
