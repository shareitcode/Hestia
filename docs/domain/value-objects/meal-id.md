# MealId

**Purpose**: Strongly-typed identifier for a `Meal` aggregate. Prevents primitive obsession when referenced from `Expense`, `MealMenuItem`, `MealVote`, or `MealContribution`.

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
  "value": "meal-11111111-2222-3333-4444-555555555555"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"mealId": "meal-1111..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [Meal](../entities/meal.md).

## Used By
- Primary key: [Meal](../entities/meal.md)
- Foreign key: [Expense](../entities/expense.md) (`relatedMealId`), MealMenuItem, MealVote, MealContribution (`meal_id`)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [Meal Entity](../entities/meal.md)
