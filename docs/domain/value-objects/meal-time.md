# MealTime

**Purpose**: Specific date and time for a meal

## Attributes
- `date`: Date (required)
- `time`: Time (required, HH:MM format)
- `mealType`: MealType enum (required)

## Methods
- `toDateTime()`: Combine date and time
- `format()`: Display as "Friday, July 10 at 7:00 PM"
- `isBefore(otherMealTime)`: Comparison

## Example
```json
{
  "date": "2026-07-10",
  "time": "19:00",
  "mealType": "DINNER"
}
```

---

## Related Documentation
- [Value Objects Overview](./README.md)
