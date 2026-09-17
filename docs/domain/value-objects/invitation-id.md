# InvitationId

**Purpose**: Strongly-typed identifier for an `Invitation` aggregate. Prevents primitive obsession when referenced from `RSVP` or `InvitationReminder`.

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
  "value": "inv-11111111-2222-3333-4444-555555555555"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"invitationId": "inv-1111..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [Invitation](../entities/invitation.md).

## Used By
- Primary key: [Invitation](../entities/invitation.md)
- Foreign key: [RSVP](../entities/rsvp.md) (`invitationId`), InvitationReminder (`invitation_id`)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [Invitation Entity](../entities/invitation.md)
