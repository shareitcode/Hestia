# Money

**Purpose**: Represents an amount with currency

## Attributes
- `amount`: Decimal (required, >= 0)
- `currency`: String (required, ISO 4217 code)

## Validation
- Amount must be non-negative
- Currency must be valid ISO code (EUR, USD, GBP, etc.)
- Precision: 2 decimal places

## Methods
- `add(money)`: Add two money objects (same currency)
- `subtract(money)`: Subtract money
- `multiply(factor)`: Multiply by number
- `divide(divisor)`: Divide by number
- `equals(money)`: Compare amounts
- `format()`: Display with currency symbol

## Example
```json
{
  "amount": 450.50,
  "currency": "EUR"
}
```

**Formatted**: €450.50

---

## Related Documentation
- [Value Objects Overview](./README.md)
