# Kottravai Firestore Security Specification

## 1. Data Invariants
1. **Owner-Scoped PII & Records (`ownerUid`)**: Every bulk order, quotation request, custom hamper, contact enquiry, and saved cart is bound to `ownerUid == request.auth.uid` on creation. Non-operations customers can only `get` and `list` documents where `resource.data.ownerUid == request.auth.uid`.
2. **Tiered Role-Based Access Control (Customer vs Evaluator vs Primary Admin)**:
   - Registrations in `/users/{userId}` strictly enforce `role == 'customer'` on creation (or `role == 'evaluator'` ONLY when `isEvaluator()` is true) and forbid modifying `role` on update. No client can ever self-assign `role == 'admin'`.
   - **Primary Administrators** (`request.auth.token.admin == true`, `/admins/{uid}`, or verified admin `sanjit.sr2025cse@sece.ac.in` with `email_verified == true`) hold full operational permissions, including managing `/admins/{uid}`, `/evaluators/{uid}`, and deleting records.
   - **Evaluator Demo Account** (`evaluator@kottravai.demo`, `/evaluators/{uid}`, or custom claim `role == 'evaluator'`) can view and manage operational workflows in the Admin Dashboard (Product Catalogue updates, Bulk Order status & approval updates, Quotation approvals, Customer Enquiries viewing, and Custom Hampers viewing).
   - Evaluators are strictly blocked by both Firestore rules and backend endpoints from creating or modifying `/admins/{uid}`, changing administrator permissions, reading/listing other users' `/users/{uid}` PII, deleting real customer data (`orders`, `quotes`, `hampers`, `contacts`, `users`), deleting catalogue products, modifying security settings, or accessing secrets/credentials.
3. **Server-Authoritative Quotation Pricing & Session Role Verification**: Express `/api/quotes`, `/api/hampers`, and `/api/auth/session-role` verify the caller's Firebase ID token (`verifyIdToken`). Sensitive backend routes (`/api/admin/admins`, `/api/admin/customer-data/*`, `/api/admin/security-settings`) enforce primary administrator authorization and reject evaluators and customers with `403 Forbidden`.
4. **Immutable Audit Fields & Bounded Arrays**: `ownerUid`, `id`/`ref`, `role`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` validate against `request.time`.

## 2. Adversarial Security Matrix ("Dirty Dozen+")
1. Customer attempting to register or update `/users/{uid}` with `role: "admin"` or `role: "evaluator"` -> `PERMISSION_DENIED`.
2. Evaluator attempting to update `/users/{uid}` to `role: "admin"` -> `PERMISSION_DENIED`.
3. Customer attempting to read `/quotes/{otherRef}` or list all `/quotes` without `ownerUid == auth.uid` -> `PERMISSION_DENIED`.
4. Customer attempting to submit a quotation with `status: "Approved"` or `approvedTotal` -> `PERMISSION_DENIED`.
5. Customer attempting to update an approved quotation or change `approvedTotal` -> `PERMISSION_DENIED`.
6. Customer attempting to change an order `status` or set `quoteApproved: true` -> `PERMISSION_DENIED`.
7. Customer attempting to write or delete `/products/{productId}` -> `PERMISSION_DENIED`.
8. Customer or Evaluator attempting to read, list, create, update, or delete `/admins/{uid}` -> `PERMISSION_DENIED`.
9. Evaluator attempting to delete `/orders/{id}`, `/quotes/{id}`, `/hampers/{id}`, `/contacts/{id}`, `/users/{id}`, or `/products/{id}` -> `PERMISSION_DENIED`.
10. Evaluator attempting to list `/users` or read another user's `/users/{otherUid}` PII -> `PERMISSION_DENIED`.
11. Unverified admin email token (`email_verified == false`) attempting admin actions -> `PERMISSION_DENIED`.
12. Evaluator calling backend `POST /api/admin/admins`, `DELETE /api/admin/customer-data/:collection/:id`, or `PATCH /api/admin/security-settings` -> `403 Forbidden`.
13. Tampered unit price or total sent to `POST /api/quotes` -> ignored; server recomputes from authoritative catalogue.
14. Unauthenticated `POST /api/quotes` or `GET /api/auth/session-role` -> `401 Unauthorized`.
