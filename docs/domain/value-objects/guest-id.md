# GuestId

**Purpose**: Strongly-typed identifier for a `Guest` aggregate. Prevents primitive obsession when the guest identifier is passed around (e.g. in domain event payloads).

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
  "value": "guest-11111111-2222-3333-4444-555555555555"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"guestId": "guest-1111..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [Guest](../entities/guest.md).

## Used By
- Primary key: [Guest](../entities/guest.md)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [Guest Entity](../entities/guest.md)
