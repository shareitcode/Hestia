# AccommodationId

**Purpose**: Strongly-typed identifier for an `Accommodation` aggregate (a bed/room/spot within a house). Prevents primitive obsession when referenced from `Expense` or `Booking`.

## Attributes
- `value`: UUID (required, non-empty)

## Validation
- Must be a valid, non-empty UUID

## Behavior
- Immutable once created
- Equality by value — two `AccommodationId` instances with the same underlying UUID are equal
- No business logic beyond identity (thin wrapper over UUID)

## Example
```json
{
  "value": "acc-12345678-1234-5678-1234-567812345678"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"accommodationId": "acc-1234..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [Accommodation](../entities/accommodation.md).

## Used By
- Primary key: [Accommodation](../entities/accommodation.md)
- Foreign key: [Expense](../entities/expense.md) (`relatedAccommodationId`), Booking (`accommodation_id`)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [Accommodation Entity](../entities/accommodation.md)
