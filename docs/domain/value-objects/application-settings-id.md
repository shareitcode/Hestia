# ApplicationSettingsId

**Purpose**: Strongly-typed identifier for the `ApplicationSettings` aggregate (a singleton-style configuration entity). Prevents primitive obsession even though this aggregate is not typically referenced by foreign keys elsewhere.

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
  "value": "settings-11111111-2222-3333-4444-555555555555"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"id": "settings-1111..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [ApplicationSettings](../entities/application-settings.md).

## Used By
- Primary key: [ApplicationSettings](../entities/application-settings.md)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [ApplicationSettings Entity](../entities/application-settings.md)
