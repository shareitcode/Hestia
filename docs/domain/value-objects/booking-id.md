# BookingId

**Purpose**: Strongly-typed identifier for a `Booking` (sub-entity of `Accommodation` representing one user's night-by-night reservation of a bed). Prevents primitive obsession when referenced in domain event payloads.

## Attributes
- `value`: UUID (required, non-empty)

## Validation
- Must be a valid, non-empty UUID

## Behavior
- Immutable once created
- Equality by value
- No business logic beyond identity (thin wrapper over UUID)

## Example
```json
{
  "value": "booking-11111111-2222-3333-4444-555555555555"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"bookingId": "booking-1111..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [Accommodation](../entities/accommodation.md) (`accommodation_bookings` table).

## Used By
- Primary key: Booking sub-entity, documented in [Accommodation](../entities/accommodation.md)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [Accommodation Entity](../entities/accommodation.md)
