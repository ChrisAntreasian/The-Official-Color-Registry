# Color Purchasing And Naming

## Current Scope

The app currently supports claiming available colors and naming owned colors.

## Claiming Workflow

- user selects a hex color
- app checks whether the color is already owned
- if available and affordable, the user can claim it
- claiming uses a database RPC and creates ownership plus transaction history

## Naming Workflow

- owned colors can be named from the color detail page
- renaming is enforced through a database RPC
- naming is an ownership-sensitive capability and should remain backend-enforced

## Important Business Rules

- base colors and premium colors use pricing rules from app config and SQL functions
- ownership changes and name changes should be treated as important state transitions
- failures in claim or rename flows should preserve a clear error message for the user

## Testing Notes

- the picker route and color-related server loads have test coverage
- regression tests should be added when pricing, ownership checks, or naming behavior changes
