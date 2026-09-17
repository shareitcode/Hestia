# ExpenseId

**Purpose**: Strongly-typed identifier for an `Expense` aggregate. Prevents primitive obsession when referenced from `ExpenseSplit`.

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
  "value": "exp-11111111-2222-3333-4444-555555555555"
}
```

**Wire format note**: Serialized as a plain UUID string on the wire (e.g. `"expenseId": "exp-1111..."`). The VO wrapper is a domain-layer concept only — it does not change JSON payloads or the SQL `UUID` column type. See the SQL schema notes in [Expense](../entities/expense.md).

## Used By
- Primary key: [Expense](../entities/expense.md)
- Foreign key: ExpenseSplit (`expense_id`)

---

## Related Documentation
- [Value Objects Overview](./README.md)
- [Expense Entity](../entities/expense.md)
