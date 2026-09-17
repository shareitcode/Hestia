# EventId

**Purpose**: Strongly-typed identifier for an `Event` aggregate. Prevents primitive obsession — an `EventId` cannot be accidentally passed where a `UserId` or `HouseId` is expected, even though both wrap a `UUID`.

## Attributes
- `value`: UUID (required, non-empty)

## Validation
- Must be a valid, non-empty UUID

## Behavior
- Immutable once created
- Equality by value — two `EventId` instances with the same underlying UUID are equal
- No business logic beyond identity (thin wrapper over UUID)

## Example
```json
{
  "value": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"eventId": "e4b3c2d1-..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [Event](../entities/event.md).

## Used By
- Primary key: [Event](../entities/event.md)
- Foreign key: [Accommodation](../entities/accommodation.md), [Expense](../entities/expense.md), [Guest](../entities/guest.md), [Invitation](../entities/invitation.md), [Meal](../entities/meal.md), [RSVP](../entities/rsvp.md)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [Event Entity](../entities/event.md)
