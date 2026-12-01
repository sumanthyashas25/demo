# Barrel House Bar & Kitchen — Firestore Security Specification

## 1. Data Invariants
1. **Menu Integrity**: `menuItems` are publicly readable for diners, but `create`, `update`, and `delete` are strictly restricted to verified staff admins (`isAdmin()`). Prices must be positive numbers (`>= 0 && <= 100000`), and all string fields have strict `.size()` bounds.
2. **PII Isolation on Reservations & Inquiries**: Customer `phone` and `email` in `reservations` and `inquiries` are never readable or listable by unauthenticated users or other guests. Only `isAdmin()` can list/read all reservations and inquiries; an authenticated user can only `get` or `list` reservations where `resource.data.userId == request.auth.uid`.
3. **Immutable Creation Fields & Server Timestamps**: `createdAt` must equal `request.time` on creation and cannot be modified on update. `updatedAt` must equal `request.time` on every write.
4. **Status & State Integrity**: Public reservation creation must start with `status == 'pending'` and public inquiry creation must start with `status == 'new'`. Guests cannot self-confirm reservations (`status == 'confirmed'`).
5. **Verified Admin Email Spoofing Protection**: Admin checks require `request.auth != null && request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Menu Mutation**: Anonymous `create`/`update`/`delete` on `/menuItems/{id}`.
2. **Shadow Field Injection on Reservation**: Submitting a reservation with an extra `isVipBypass: true` or `adminOverride: true` key.
3. **Self-Confirmed Reservation**: Guest creating a reservation with `status: "confirmed"` instead of `"pending"`.
4. **Unverified Admin Email Spoof**: Request with `auth.token.email == "sumanthyashas25@gmail.com"` and `auth.token.email_verified == false`.
5. **PII Blanket Read on Reservations**: Guest or non-admin signed-in user calling `getDocs(collection(db, "reservations"))` without `where("userId", "==", uid)`.
6. **PII Read on Inquiries**: Non-admin signed-in user reading `/inquiries/{id}`.
7. **ID Poisoning**: Document ID longer than 128 chars or containing invalid characters (`../etc`).
8. **Type / Bounds Poisoning**: Creating a `menuItems` doc with `price: "free"` or `description` > 350 chars.
9. **Client Timestamp Forgery**: Creating a reservation with `createdAt` set to a past client date instead of `request.time`.
10. **Owner Hijack on Reservation Create**: Signed-in user A creating a reservation with `userId: "userB_uid"`.
11. **Privilege Escalation**: Non-admin user writing to `/staffAdmins/attacker@example.com`.
12. **Terminal State Tampering**: Non-admin user updating an existing reservation's `status` or `partySize`.
