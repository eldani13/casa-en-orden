// Verification specification for CASA EN ORDEN Firestore security rules.
// Designed for @firebase/rules-unit-testing against the Dirty Dozen payloads.

export const DIRTY_DOZEN_CASES = [
  { name: '1. Unauthenticated product create', expected: 'PERMISSION_DENIED' },
  { name: '2. Non-admin signed-in product create', expected: 'PERMISSION_DENIED' },
  { name: '3. Admin product create with shadow field', expected: 'PERMISSION_DENIED' },
  { name: '4. Admin product update modifying publishedAt', expected: 'PERMISSION_DENIED' },
  { name: '5. Unauthenticated query of draft products', expected: 'PERMISSION_DENIED' },
  { name: '6. Unauthenticated read on newsletter_subscribers PII', expected: 'PERMISSION_DENIED' },
  { name: '7. Newsletter create with consent false', expected: 'PERMISSION_DENIED' },
  { name: '8. Contact message create with status != new', expected: 'PERMISSION_DENIED' },
  { name: '9. Click event for nonexistent productId', expected: 'PERMISSION_DENIED' },
  { name: '10. Click event with forged createdAt != request.time', expected: 'PERMISSION_DENIED' },
  { name: '11. Cross-user favorite write', expected: 'PERMISSION_DENIED' },
  { name: '12. Unverified email spoof attempting admin delete', expected: 'PERMISSION_DENIED' },
];
