# Admin Panel Priority - Decision Note

**Date**: 2026-10-24  
**Feature**: Color Economy Platform  

---

## Summary of Discussion

Discussed the vision for The Official Color Registry platform where users can:
- Buy/sell colors and participate in auctions with interest fees
- Use a drawing app limited to their owned colors
- Have public/private canvas modes
- Receive economic rewards/penalties through badge system (no explicit censorship)

**Admin goal**: Enforce moderation policies while maintaining user freedom.

---

## Key Decisions Made

### 1. Permission Model ✅
**Decision**: Single Admin role with full control over financial operations  
*Rationale*: Simplifies admin navigation, allows flexibility for economic decisions

### 2. MVP Admin Actions ✅  
**Decided**: Focus on two actions first:
- **A**: Manage color transactions (approve/reject/refunds)
- **D**: Freeze user balances / restrict canvas access  

*Deferred*: Block users from specific brushes, public moderation log, watermarks

### 3. Policy Enforcement Strategy ✅
**Decision**: User reporting + manual admin review  
*Rationale*: Avoids censorship concerns; human discretion for edge cases

### 4. Drawing App - Access Model ✅
**Decision**: Server enforces brush/color ownership (Option A)
- Cannot cheat client-side checks
- Admin can override when necessary

---

## Critical Requirements

### Admin Navigation (CRITICAL - First Priority)
The admin panel **MUST have adequate navigation** to:
- Find users/transactions easily
- Navigate between economic vs moderation functions
- Access audit logs and decision history
- Search/filter by user, color, transaction, timestamp

*Without this foundation, other admin features cannot be used effectively.*

---

## Forward Planning Notes

Per SKILL.md standards, note the following extensions for future work:

| Feature | Priority | Notes |
|---------|----------|-------|
| Auction system | Post-MVP | Interest/fee calculation needed |
| Advanced moderation (auto-flagging) | Future | Consider AI detection |
| Social drawing features | TBD | Collaborative canvas model? |
| Community-brushed tools | TBD | User-created brush system |

---

## Testing Priorities

Per SKILL.md Section 4:
- **Utility tests** for pure logic (badge calculation, transaction approval)
- **Server-load tests** for route data behavior (freeze functionality, audit log)
- **Regression tests** for breaking existing color marketplace flows

---

## Next Implementation Order

1. Phase 1: Core Backend Foundation (Week 1-2)
   - User auth & session management
   - Badge assignment logic
   - Transaction approval workflow
   - Admin navigation system **(Priority)**

2. Phase 2: Drawing App MVP (Week 3-4)
   - Canvas rendering with brush support
   - Public/Private canvas modes
   - Brush access limited to owned colors
   - Canvas freeze functionality

3. Phase 3: Auction System (Post-MVP)

---

*Note updated for future sessions and planning decisions.*