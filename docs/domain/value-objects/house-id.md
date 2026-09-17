# HouseId

**Purpose**: Strongly-typed identifier for a House (the physical location owning one or more `Accommodation` spots — e.g. "Father's house", "Uncle's house"). Prevents primitive obsession when referencing houses from `Accommodation`.

> **Gap note**: There is no dedicated `House` entity documentation file yet (see `docs/domain/entities/`). `HouseId` is documented here because it is already referenced as a foreign key (`houseId`) on `Accommodation`. Creating a full `House` entity doc is tracked as a separate, out-of-scope follow-up.

## Attributes
- `value`: UUID (required, non-empty)

## Validation
- Must be a valid, non-empty UUID

## Behavior
- Immutable once created
- Equality by value — two `HouseId` instances with the same underlying UUID are equal
- No business logic beyond identity (thin wrapper over UUID)

## Example
```json
{
  "value": "house-11111111-1111-1111-1111-111111111111"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"houseId": "house-1111..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [Accommodation](../entities/accommodation.md).

## Used By
- Foreign key: [Accommodation](../entities/accommodation.md)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [Accommodation Entity](../entities/accommodation.md)
