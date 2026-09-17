# InvitationReminderId

**Purpose**: Strongly-typed identifier for an `InvitationReminder` (sub-entity of `Invitation` recording a sent/scheduled reminder). Prevents primitive obsession when referenced in domain event payloads.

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
  "value": "reminder-11111111-2222-3333-4444-555555555555"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"reminderId": "reminder-1111..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [Invitation](../entities/invitation.md) (`invitation_reminders` table).

## Used By
- Primary key: InvitationReminder sub-entity, documented in [Invitation](../entities/invitation.md)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [Invitation Entity](../entities/invitation.md)
