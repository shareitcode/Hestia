# DateRange

**Purpose**: Represents a period with start and end dates

## Attributes
- `startDate`: Date (required)
- `endDate`: Date (required)

## Validation
- endDate must be >= startDate
- Both dates must be valid

## Methods
- `duration()`: Returns number of days
- `includes(date)`: Check if date falls within range
- `overlaps(otherDateRange)`: Check if ranges overlap
- `toString()`: Format as "July 10-12, 2026"

## Example
```json
{
  "startDate": "2026-07-10",
  "endDate": "2026-07-12"
}
```

---

## Related Documentation
- [Value Objects Overview](./README.md)
