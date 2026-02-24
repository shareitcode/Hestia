# Value Objects

## Overview
Value objects are immutable objects that represent descriptive aspects of the domain with no conceptual identity. They are defined by their attributes rather than an identifier.

---

## DateRange

**Purpose**: Represents a period with start and end dates

### Attributes
- `startDate`: Date (required)
- `endDate`: Date (required)

### Validation
- endDate must be >= startDate
- Both dates must be valid

### Methods
- `duration()`: Returns number of days
- `includes(date)`: Check if date falls within range
- `overlaps(otherDateRange)`: Check if ranges overlap
- `toString()`: Format as "July 10-12, 2026"

### Example
```json
{
  "startDate": "2026-07-10",
  "endDate": "2026-07-12"
}
```

---

## Money

**Purpose**: Represents an amount with currency

### Attributes
- `amount`: Decimal (required, >= 0)
- `currency`: String (required, ISO 4217 code)

### Validation
- Amount must be non-negative
- Currency must be valid ISO code (EUR, USD, GBP, etc.)
- Precision: 2 decimal places

### Methods
- `add(money)`: Add two money objects (same currency)
- `subtract(money)`: Subtract money
- `multiply(factor)`: Multiply by number
- `divide(divisor)`: Divide by number
- `equals(money)`: Compare amounts
- `format()`: Display with currency symbol

### Example
```json
{
  "amount": 450.50,
  "currency": "EUR"
}
```

**Formatted**: €450.50

---

## Address

**Purpose**: Represents a physical location

### Attributes
- `street`: String (optional, max 200 chars)
- `city`: String (required, max 100 chars)
- `postalCode`: String (optional, max 20 chars)
- `region`: String (optional, max 100 chars) - State/Province/Region
- `country`: String (required, ISO 3166 country code)
- `latitude`: Decimal (optional, -90 to 90)
- `longitude`: Decimal (optional, -180 to 180)

### Methods
- `format()`: Format as single-line string
- `formatMultiline()`: Format as multi-line address
- `distance(otherAddress)`: Calculate distance in km

### Example
```json
{
  "street": "123 Rue de la Famille",
  "city": "Lyon",
  "postalCode": "69001",
  "region": "Auvergne-Rhône-Alpes",
  "country": "FR",
  "latitude": 45.7640,
  "longitude": 4.8357
}
```

**Formatted**: 123 Rue de la Famille, 69001 Lyon, France

---

## ContactInfo

**Purpose**: Represents contact methods (email and/or phone)

### Attributes
- `email`: String (optional, valid email format)
- `phone`: String (optional, valid phone format)
- `preferredMethod`: Enum (EMAIL, PHONE, BOTH)

### Validation
- At least one of email or phone must be provided
- Email must match regex pattern
- Phone must be in E.164 format or local format

### Methods
- `canReceiveEmail()`: Check if email available
- `canReceiveSMS()`: Check if phone available
- `format()`: Display contact info

### Example
```json
{
  "email": "jean.dupont@example.com",
  "phone": "+33612345678",
  "preferredMethod": "EMAIL"
}
```

---

## DietaryRestriction

**Purpose**: Represents special dietary needs or allergies

### Attributes
- `type`: DietaryType enum (required)
- `description`: String (optional, max 500 chars)
- `severity`: Severity enum (INFO, WARNING, CRITICAL)

### Enums
**DietaryType**:
- VEGETARIAN
- VEGAN
- GLUTEN_FREE
- LACTOSE_INTOLERANT
- NUT_ALLERGY
- SHELLFISH_ALLERGY
- EGG_ALLERGY
- SOY_ALLERGY
- HALAL
- KOSHER
- DIABETIC
- LOW_SODIUM
- OTHER

**Severity**:
- INFO - Preference (can eat it but prefers not to)
- WARNING - Strong preference or mild allergy
- CRITICAL - Severe allergy or religious requirement

### Example
```json
{
  "type": "NUT_ALLERGY",
  "description": "Severe peanut and tree nut allergy",
  "severity": "CRITICAL"
}
```

---

## MealTime

**Purpose**: Specific date and time for a meal

### Attributes
- `date`: Date (required)
- `time`: Time (required, HH:MM format)
- `mealType`: MealType enum (required)

### Methods
- `toDateTime()`: Combine date and time
- `format()`: Display as "Friday, July 10 at 7:00 PM"
- `isBefore(otherMealTime)`: Comparison

### Example
```json
{
  "date": "2026-07-10",
  "time": "19:00",
  "mealType": "DINNER"
}
```

---

## Quantity

**Purpose**: Represents an amount with units

### Attributes
- `amount`: Decimal (required, > 0)
- `unit`: QuantityUnit enum (required)

### Enums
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

### Methods
- `convert(toUnit)`: Convert to different unit
- `add(quantity)`: Add quantities (same unit)
- `multiply(factor)`: Scale quantity
- `format()`: Display with unit

### Example
```json
{
  "amount": 2.5,
  "unit": "KILOGRAMS"
}
```

**Formatted**: 2.5 kg

---

## NightStay

**Purpose**: Represents which nights a guest is staying

### Attributes
- `nights`: Array of Dates (required, non-empty)

### Methods
- `includes(date)`: Check if staying on specific night
- `duration()`: Number of nights
- `overlaps(otherNightStay)`: Check overlap
- `format()`: Display as "Friday-Saturday nights"

### Example
```json
{
  "nights": ["2026-07-10", "2026-07-11"]
}
```

**Formatted**: "Friday-Saturday nights (2 nights)"

---

## PaymentReference

**Purpose**: Reference to an external payment

### Attributes
- `method`: PaymentMethod enum (required)
- `referenceNumber`: String (optional, max 100 chars)
- `transactionId`: String (optional, max 200 chars)
- `timestamp`: DateTime (required)

### Enums
**PaymentMethod**:
- CASH
- BANK_TRANSFER
- CHECK
- MOBILE_PAYMENT (Venmo, PayPal, etc.)
- CREDIT_CARD
- OTHER

### Example
```json
{
  "method": "BANK_TRANSFER",
  "referenceNumber": "REF-2026-001",
  "transactionId": "TXN-ABC123XYZ",
  "timestamp": "2026-07-05T14:30:00Z"
}
```

---

## AccessibilityNeeds

**Purpose**: Special accessibility requirements

### Attributes
- `mobilityAssistance`: Boolean (wheelchair, walker, etc.)
- `dietaryNeeds`: Array of DietaryRestriction
- `medicalNeeds`: String (optional, max 500 chars)
- `other`: String (optional, max 500 chars)

### Example
```json
{
  "mobilityAssistance": true,
  "dietaryNeeds": [
    {
      "type": "GLUTEN_FREE",
      "severity": "CRITICAL"
    }
  ],
  "medicalNeeds": "Requires ground-floor accommodation",
  "other": "Service dog accompanying"
}
```

---

## Usage Guidelines

### When to Use Value Objects

✅ **Use value objects when**:
- The concept has no identity (two addresses with same values are identical)
- The concept is immutable
- You want to encapsulate validation logic
- You need rich behavior associated with the value

❌ **Don't use value objects when**:
- The concept needs an identifier
- The concept has a lifecycle
- You need to track history/changes

### Implementation Tips

1. **Immutability**: Value objects should never change after creation
2. **Validation**: Always validate in constructor
3. **Equality**: Compare by value, not reference
4. **Methods**: Add behavior relevant to the value (formatting, calculations)
5. **Serialization**: Provide JSON serialization/deserialization

---

## Related Documentation
- [Enums](./enums.md) - Enumeration types used in value objects
- [Entities](./README.md) - Domain entities that use these value objects
- [Event Storming Workshop](./event-storming-workshop.md) - Business rules involving value objects
