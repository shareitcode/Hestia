# PaymentReference

**Purpose**: Reference to an external payment

## Attributes
- `method`: PaymentMethod enum (required)
- `referenceNumber`: String (optional, max 100 chars)
- `transactionId`: String (optional, max 200 chars)
- `timestamp`: DateTime (required)

## Enums
**PaymentMethod**:
- CASH
- BANK_TRANSFER
- CHECK
- MOBILE_PAYMENT (Venmo, PayPal, etc.)
- CREDIT_CARD
- OTHER

## Example
```json
{
  "method": "BANK_TRANSFER",
  "referenceNumber": "REF-2026-001",
  "transactionId": "TXN-ABC123XYZ",
  "timestamp": "2026-07-05T14:30:00Z"
}
```

---

## Related Documentation
- [Value Objects Overview](./README.md)
