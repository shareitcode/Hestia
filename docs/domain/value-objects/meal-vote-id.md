# MealVoteId

**Purpose**: Strongly-typed identifier for a `MealVote` (sub-entity of `Meal` recording a guest's vote on a menu item). Prevents primitive obsession when referenced in domain event payloads.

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
  "value": "vote-11111111-2222-3333-4444-555555555555"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"voteId": "vote-1111..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [Meal](../entities/meal.md) (`meal_votes` table).

## Used By
- Primary key: MealVote sub-entity, documented in [Meal](../entities/meal.md)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [Meal Entity](../entities/meal.md)
