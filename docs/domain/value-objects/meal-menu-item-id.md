# MealMenuItemId

**Purpose**: Strongly-typed identifier for a `MealMenuItem` (sub-entity of `Meal` representing one dish/item on the menu). Prevents primitive obsession when referenced from `MealVote`.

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
  "value": "menu-item-11111111-2222-3333-4444-555555555555"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"menuItemId": "menu-item-1111..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [Meal](../entities/meal.md) (`meal_menu_items` table).

## Used By
- Primary key: MealMenuItem sub-entity, documented in [Meal](../entities/meal.md)
- Foreign key: MealVote (`menu_item_id`)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [Meal Entity](../entities/meal.md)
