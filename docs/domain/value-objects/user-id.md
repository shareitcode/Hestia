# UserId

**Purpose**: Strongly-typed identifier for a `User` aggregate. Prevents primitive obsession — a `UserId` cannot be accidentally passed where an `EventId` or `AccommodationId` is expected, even though both wrap a `UUID`.

## Attributes
- `value`: UUID (required, non-empty)

## Validation
- Must be a valid, non-empty UUID

## Behavior
- Immutable once created
- Equality by value — two `UserId` instances with the same underlying UUID are equal
- No business logic beyond identity (thin wrapper over UUID)

## Example
```json
{
  "value": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"userId": "a1b2c3d4-..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [User](../entities/user.md).

## Used By
- Primary key: [User](../entities/user.md)
- Foreign key: [Accommodation](../entities/accommodation.md) (`assignedToUserId`), [Expense](../entities/expense.md) (`paidBy`, `approvedBy`), [Guest](../entities/guest.md) (`invitedByUserId`, `linkedUserId`), [Invitation](../entities/invitation.md) (`userId`, `invitedBy`), [RSVP](../entities/rsvp.md) (`userId`), Booking (`user_id`, `host_user_id`), Meal votes/contributions (`user_id`)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [User Entity](../entities/user.md)
