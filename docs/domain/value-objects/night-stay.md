# NightStay

**Purpose**: Represents which nights a guest is staying

## Attributes
- `nights`: Array of Dates (required, non-empty)

## Methods
- `includes(date)`: Check if staying on specific night
- `duration()`: Number of nights
- `overlaps(otherNightStay)`: Check overlap
- `format()`: Display as "Friday-Saturday nights"

## Example
```json
{
  "nights": ["2026-07-10", "2026-07-11"]
}
```

**Formatted**: "Friday-Saturday nights (2 nights)"

---

## Related Documentation
- [Value Objects Overview](./README.md)
