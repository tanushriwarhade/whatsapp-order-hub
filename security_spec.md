# WhatsApp Order Hub - Security Specification

## Data Invariants
1. A **User** must have a unique ID matching their Firebase Auth UID.
2. An **Order** must reference a valid `customerId` and contain at least one item.
3. Only an **Owner** can delete products or change other users' roles.
4. **Inventory** stock cannot be negative.
5. All writes must include a server-generated timestamp.

## The "Dirty Dozen" Payloads (Denial Tests)

1. **Identity Theft**: Attempting to create an order as another user by spoofing `customerId`.
2. **Privilege Escalation**: A `staff` member attempting to update their own role to `owner`.
3. **Ghost Items**: Adding a product with a negative price.
4. **Shadow Order**: Creating an order without a `customerName`.
5. **Unauthorized Inventory Burn**: A non-authenticated user trying to delete an item.
6. **Relational Orphan**: Creating an order for a customer that doesn't exist (if checked).
7. **Timestamp Spoof**: Sending a client-side `createdAt` date instead of `request.time`.
8. **Massive Payload**: Sending a 1MB string in the `whatsappMsg` field.
9. **Status Skip**: A `staff` member trying to set an order to `delivered` if restricted (simple RBAC).
10. **Shadow Field**: Adding `isVerified: true` to a user profile.
11. **ID Poisoning**: Using a 2KB string as a document ID.
12. **Customer Hijack**: Changing a customer's `phoneNumber` without permission.

## Security Controls
- **Attribute-Based Access Control**: Roles stored in `users` collection.
- **Input Validation**: Strict schema checks for all entities.
- **Identity Pinning**: `request.auth.uid` must match owner fields.
