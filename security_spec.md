# Signature Cut — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default-Deny Catch-All**: Every path not explicitly matched is denied for both reads and writes (`match /{document=**} { allow read, write: if false; }`).
2. **PII Isolation**: Private customer PII (`customers`, `appointments` of other guests, `users/{uid}`) is strictly restricted to the owning user (`createdByUid == request.auth.uid`) or verified salon admins (`isAdmin()`). Public availability checks query `public_slots`, which contains zero PII.
3. **Strict Path Variable Hardening**: Every single-document operation (`get`, `create`, `update`, `delete`) enforces `isValidId()` (`^[a-zA-Z0-9_\\-]+$`, max 128 chars).
4. **Privilege Escalation Prevention**: Users registering a profile in `/users/{userId}` can only set `role: 'customer'`; assigning `owner`, `manager`, or `receptionist` requires an existing verified `isAdmin()`.
5. **Immutable Audit Trail & Temporal Integrity**: All `createdAt` / `updatedAt` timestamps must match `request.time`. Audit logs cannot be updated or deleted once created.
6. **Terminal State Locking**: Completed or Cancelled appointments cannot be modified by non-admin users.
7. **Anti-Update-Gap**: Every `update` block validates `isValid[Entity](incoming())` and uses `affectedKeys().hasOnly(...)` per action, with an `isAdmin()` override.

## 2. "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Self-Role Escalation**: Non-admin creates `/users/{uid}` with `role: "owner"`.
2. **Ghost / Shadow Field Injection**: Authenticated user creates an appointment with an extra `"isAdminApproved": true` shadow field.
3. **Identity Spoofing**: Authenticated user A creates an appointment with `createdByUid: "user_B"`.
4. **Email Spoofing**: Unverified JWT with `email: "tanvirrahim77@gmail.com"` and `email_verified: false` attempts admin read of `/salons/signature-cut-gulshan/customers`.
5. **ID Poisoning**: Write to `/salons/signature-cut-gulshan/appointments/bad$id..with..chars` or a 500-char ID.
6. **Client Timestamp Forgery**: Creating an appointment with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
7. **PII Scraping (`allow list` bypass)**: Non-admin queries `/salons/signature-cut-gulshan/customers` or `/salons/signature-cut-gulshan/appointments` without `where('createdByUid', '==', uid)`.
8. **Terminal State Mutation**: Non-admin attempts to change an appointment whose `existing().status == "Completed"` back to `"Pending"`.
9. **Parent Orphan Write**: Creating an appointment referencing a non-existent `salonId` or `serviceId`.
10. **Negative / Non-Integer Monetary Poisoning**: Creating a service or sale with `price: -500` or `price: 12.5` (float).
11. **Audit Log Tampering**: Even an authenticated user (or non-owner) attempting `update` or `delete` on `/salons/{salonId}/audit_logs/{logId}`.
12. **Cross-Tenant Salon Write**: Creating a service under `/salons/salon-A/services/srv1` with `salonId: "salon-B"`.
