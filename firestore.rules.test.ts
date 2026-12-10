/**
 * Security Rule & API Verification Matrix for Kottravai Authentication & RBAC
 */
export interface SecurityTestCase {
  id: number;
  name: string;
  target: string;
  expected: string;
}

export const SECURITY_VERIFICATION_MATRIX: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Customer registration enforces role=customer',
    target: '/users/{uid} create',
    expected: 'ALLOW only when role == "customer" and uid == auth.uid',
  },
  {
    id: 2,
    name: 'Customer or Evaluator attempting to change role to admin',
    target: '/users/{uid} update',
    expected: 'PERMISSION_DENIED (affectedKeys excludes role and role == existing().role)',
  },
  {
    id: 3,
    name: 'Customer or Evaluator attempting to create or list /admins/{uid}',
    target: '/admins/{uid} create/list',
    expected: 'PERMISSION_DENIED (requires primary isAdmin())',
  },
  {
    id: 4,
    name: 'Customer attempting to read another customer quotation',
    target: '/quotes/{quoteId} get/list',
    expected: 'PERMISSION_DENIED (requires resource.data.ownerUid == auth.uid || isOperationsUser())',
  },
  {
    id: 5,
    name: 'Customer attempting to modify approved quotation',
    target: '/quotes/{quoteId} update',
    expected: 'PERMISSION_DENIED (updates restricted to isOperationsUser())',
  },
  {
    id: 6,
    name: 'Customer attempting to submit quote pre-marked Approved',
    target: '/quotes/{quoteId} create',
    expected: 'PERMISSION_DENIED (requires status == "Estimated" and no approvedTotal)',
  },
  {
    id: 7,
    name: 'Customer attempting to change order status or quoteApproved',
    target: '/orders/{orderId} update',
    expected: 'PERMISSION_DENIED (updates restricted to isOperationsUser())',
  },
  {
    id: 8,
    name: 'Customer attempting to modify product catalogue prices',
    target: '/products/{productId} write',
    expected: 'PERMISSION_DENIED (writes restricted to isOperationsUser())',
  },
  {
    id: 9,
    name: 'Unverified email spoofing admin email',
    target: 'Any primary admin rule',
    expected: 'PERMISSION_DENIED (isAdmin() requires email_verified == true)',
  },
  {
    id: 10,
    name: 'Evaluator attempting to delete customer order, quote, hamper, enquiry, or product',
    target: '/orders, /quotes, /hampers, /contacts, /products delete',
    expected: 'PERMISSION_DENIED (delete restricted strictly to primary isAdmin())',
  },
  {
    id: 11,
    name: 'Evaluator attempting to list /users or read another user profile',
    target: '/users/{uid} get/list',
    expected: 'PERMISSION_DENIED (PII listing/reading restricted to owner or primary isAdmin())',
  },
  {
    id: 12,
    name: 'Evaluator calling restricted primary-admin backend endpoints',
    target: 'POST /api/admin/admins, DELETE /api/admin/customer-data/*, PATCH /api/admin/security-settings',
    expected: '403 Forbidden (backend verifyIdToken enforces primary admin role)',
  },
  {
    id: 13,
    name: 'Client submitting tampered unit price/total to POST /api/quotes',
    target: 'POST /api/quotes',
    expected: 'Server ignores client price/total and computes authoritative total from product record',
  },
];
