# RsvpId

**Purpose**: Strongly-typed identifier for an `RSVP` aggregate. Prevents primitive obsession when referenced from `Guest`, `Booking`, or `RSVPModification`.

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
  "value": "rsvp-11111111-2222-3333-4444-555555555555"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"rsvpId": "rsvp-1111..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [RSVP](../entities/rsvp.md).

## Used By
- Primary key: [RSVP](../entities/rsvp.md)
- Foreign key: [Guest](../entities/guest.md) (`hostRsvpId`), Booking (`rsvp_id`), RSVPModification (`rsvp_id`)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [RSVP Entity](../entities/rsvp.md)
