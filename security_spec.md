# Kottravai Firestore Security Specification

## 1. Data Invariants
1. **Owner-Scoped PII & Records (`ownerUid`)**: Every bulk order, quotation request, custom hamper, contact enquiry, and saved cart is bound to `ownerUid == request.auth.uid` on creation. Non-admin customers can only `get` and `list` documents where `resource.data.ownerUid == request.auth.uid`.
2. **Role-Based Access Control (Customer vs Admin)**:
   - Registrations in `/users/{userId}` strictly enforce `role == 'customer'` on creation and forbid modifying `role` on update.
   - Only verified administrators (`request.auth.token.admin == true`, `/admins/{uid}`, or verified admin `sanjit.sr2025cse@sece.ac.in` with `email_verified == true`) can view all quotations/orders/enquiries, approve quotations, update order statuses, or manage `/products/{productId}`.
3. **Server-Authoritative Quotation Pricing**: Express `/api/quotes` verifies the caller's Firebase ID token (`verifyIdToken`), retrieves authoritative pricing/MOQ from Firestore `/products/{productId}` (using the caller's Bearer token), computes subtotal/discounts/total on the backend ignoring client-supplied prices, and commits an `Estimated` quotation separated from Admin-approved `approvedTotal`.
4. **Immutable Audit Fields & Bounded Arrays**: `ownerUid`, `id`/`ref`, `role`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` validate against `request.time`.

## 2. Adversarial Security Matrix
1. Customer attempting to register or update `/users/{uid}` with `role: "admin"` -> `PERMISSION_DENIED`.
2. Customer attempting to read `/quotes/{otherRef}` or list all `/quotes` without `ownerUid == auth.uid` -> `PERMISSION_DENIED`.
3. Customer attempting to submit a quotation with `status: "Approved"` or `approvedTotal` -> `PERMISSION_DENIED`.
4. Customer attempting to update an approved quotation or change `approvedTotal` -> `PERMISSION_DENIED`.
5. Customer attempting to change an order `status` or set `quoteApproved: true` -> `PERMISSION_DENIED`.
6. Customer attempting to write or delete `/products/{productId}` -> `PERMISSION_DENIED`.
7. Customer attempting to write `/admins/{uid}` -> `PERMISSION_DENIED`.
8. Unverified admin email token (`email_verified == false`) attempting admin actions -> `PERMISSION_DENIED`.
9. Tampered unit price or total sent to `POST /api/quotes` -> ignored; server recomputes from authoritative catalogue.
10. Unauthenticated `POST /api/quotes` -> `401 Unauthorized`.
