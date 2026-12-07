# Color Economy Platform Planning Document
**Created**: 2026-10-24  
**Status**: MVP Planning Phase  
**Skill ID**: colors-feature-delivery

---

## 1. Objective

Build a managed economy platform where users can:
- Purchase and rent/sell colors from each other (with auction capability)
- Access a drawing application with brush limits based on color ownership
- Have public/private canvas modes
- Receive economic incentives/disadvantages through badge system

Admin panel should enforce moderation policies without explicit censorship.

---

## 2. Permission Model & User Roles

### Decision: Single Admin Role with Full Control

We agreed on **Option A**: One Admin role with full control over financial operations (can fines/adjust economy).

**Rationale**: 
- Simplifies navigation and decision-making for admin
- Allows flexibility to make economic adjustments as needed
- Reduces complexity while still enforcing policy compliance

### User Types:
| Role | Description | Permissions |
|------|-------------|-------------|
| **User** | Regular color buyer/seller/drawer | Purchase colors, draw on owned canvas, participate in auctions |
| **Admin** | Platform operator & moderator | Full access to admin panel (economic + moderation controls) |

---

## 3. Admin Actions Needed (MVP Scope)

### Decision: Focus on A + D for MVP

Based on brainstorming, the following admin actions are needed for initial MVP:

1. **Manage Color Transactions** (A)
   - Approve/reject suspicious transactions
   - Refund users with transaction disputes
   - Monitor auction activity and collect fees

2. **Freeze Canvas / Economic Actions** (D)
   - Freeze user balances temporarily
   - Override color access for specific cases
   - Lock/unlock color availability

### Deferred Admin Actions (Future Enhancements):
- Block users from accessing specific brushes/colors permanently
- Watermark requirement for public canvases
- Public moderation log/transparency tool
- Ban users entirely from platform

---

## 4. Policy Enforcement Strategy

### Decision: User Reporting + Manual Review (Option A)

The grand vision requires **manual review** of user content + decisions by admin before enforcement.

**Rationale**: 
- Avoids censorship concerns (human discretion, not automated blocking)
- Maintains flexibility to handle edge cases
- Admin has direct control over fine/penalty assignment

### Reporting Workflow:
1. User reports "flagged" content (racist iconography or other policy violations)
2. Admin reviews report + verifies context
3. Admin decides on penalty (fine, freeze balance, temporary restrictions)
4. Action logged with audit trail for transparency

---

## 5. Feature Implementation Order (MVP Sequence)

Per SKILL.md "Backend Before UI" guidance:

### Phase 1: Core Backend Foundation (Week 1-2)
- [ ] Database schema for users, badges, balances, transactions
- [ ] User authentication & session management
- [ ] Badge assignment logic (positive/negative triggers)
- [ ] Transaction approval workflow
- [ ] Admin navigation system (critical foundation)

### Phase 2: Drawing App MVP (Week 3-4)
- [ ] Basic canvas rendering with brush support
- [ ] Public/Private canvas modes
- [ ] Brush access limited to user's owned colors
- [ ] Canvas freeze functionality

### Phase 3: Auction System (Post-MVP)
- [ ] Color auction creation & bidding flow
- [ ] Interest rate/fee calculation
- [ ] Admin override controls for auctions

---

## 6. Forward Planning: Drawing App Extensions

As noted per SKILL.md Section 5, the following extensions will be considered later:

| Extension | Status | Notes |
|-----------|--------|-------|
| New brush types (watercolor, charcoal) | Planned | Modular architecture needed |
| Community-brushed tools | TBD | User-created tools possible? |
| Social features (collaborative drawing) | TBD | Separate canvas sharing model? |
| Advanced moderation (auto-flagging) | TBD | AI detection for problematic content |

**Architecture Decision**: All features must support modular design to allow future extensions without breaking existing functionality.

---

## 7. Technical Requirements

### Admin Navigation Requirement (CRITICAL)

Per our discussion, the admin panel **MUST** have adequate navigation from the start so admins can:
- Find their users/transactions easily
- Navigate between different admin functions (economic vs moderation)
- Access audit logs and decision history
- Search/filter by user, color, transaction, timestamp

### Database Schema Considerations

Key tables needed for MVP:
- `users` - user info, role type (user/admin)
- `badges` - user badge assignments with timestamps
- `color_ownership` - who owns which colors
- `transactions` - purchase/rental/sale records
- `canvas_sessions` - drawing canvas with freeze state
- `admin_audit_log` - all admin actions for transparency

---

## 8. Deliverables Checklist

Per SKILL.md "Deliverable Shape", after completing this feature we will have:

- [ ] Code implementation (backend first, then UI)
- [ ] Tests for changed behavior (transaction workflow, freeze functionality)
- [ ] Updated docs (dev documentation + user-facing help if needed)
- [ ] Planning note for future extensions (auction system, advanced moderation)

---

## 9. Next Steps

1. **Immediate**: Implement backend foundation (Phase 1 above)
2. **Critical Path**: Admin navigation system must work before any other admin feature
3. **Documentation**: Keep this document updated as we build

**Recommended First Implementation Priority**: 
Admin panel with transaction management + freeze functionality

---

*End of Planning Document*