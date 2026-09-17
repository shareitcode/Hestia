# RsvpModificationId

**Purpose**: Strongly-typed identifier for an `RSVPModification` (sub-entity of `RSVP` recording an edit/history entry). Prevents primitive obsession when referenced in domain event payloads.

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
  "value": "rsvp-mod-11111111-2222-3333-4444-555555555555"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"modificationId": "rsvp-mod-1111..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [RSVP](../entities/rsvp.md) (`rsvp_modifications` table).

## Used By
- Primary key: RSVPModification sub-entity, documented in [RSVP](../entities/rsvp.md)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [RSVP Entity](../entities/rsvp.md)
