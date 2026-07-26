# ContactInfo

**Purpose**: Represents contact methods (email and/or phone)

## Attributes
- `email`: String (optional, valid email format)
- `phone`: String (optional, valid phone format)
- `preferredMethod`: Enum (EMAIL, PHONE, BOTH)

## Validation
- At least one of email or phone must be provided
- Email must match regex pattern
- Phone must be in E.164 format or local format

## Methods
- `canReceiveEmail()`: Check if email available
- `canReceiveSMS()`: Check if phone available
- `format()`: Display contact info

## Example
```json
{
  "email": "jean.dupont@example.com",
  "phone": "+33612345678",
  "preferredMethod": "EMAIL"
}
```

---

## Related Documentation
- [Value Objects Overview](./README.md)
