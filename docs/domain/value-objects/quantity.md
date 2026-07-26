# Quantity

**Purpose**: Represents an amount with units

## Attributes
- `amount`: Decimal (required, > 0)
- `unit`: QuantityUnit enum (required)

## Enums
**QuantityUnit**:
- GRAMS
- KILOGRAMS
- MILLILITERS
- LITERS
- PIECES
- SERVINGS
- PORTIONS
- BOTTLES
- CANS
- PACKAGES

## Methods
- `convert(toUnit)`: Convert to different unit
- `add(quantity)`: Add quantities (same unit)
- `multiply(factor)`: Scale quantity
- `format()`: Display with unit

## Example
```json
{
  "amount": 2.5,
  "unit": "KILOGRAMS"
}
```

**Formatted**: 2.5 kg

---

## Related Documentation
- [Value Objects Overview](./README.md)
