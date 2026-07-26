# Value Objects

## Overview
Value objects are immutable objects that represent descriptive aspects of the domain with no conceptual identity. They are defined by their attributes rather than an identifier.

## List of Value Objects
- [DateRange](./date-range.md) - Period with start and end dates
- [Money](./money.md) - Amount with currency
- [Address](./address.md) - Physical location
- [ContactInfo](./contact-info.md) - Contact methods (email and/or phone)
- [DietaryRestriction](./dietary-restriction.md) - Dietary patterns/preferences
- [AllergenInfo](./allergen-info.md) - Specific food allergen and severity
- [MealTime](./meal-time.md) - Specific date and time for a meal
- [Quantity](./quantity.md) - Amount with units
- [NightStay](./night-stay.md) - Nights a guest is staying
- [PaymentReference](./payment-reference.md) - Reference to an external payment
- [AccessibilityNeeds](./accessibility-needs.md) - Special accessibility requirements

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
- [Enums](../enums.md) - Enumeration types used in value objects
- [Entities](../entities/) - Domain entities that use these value objects
- [Event Storming Workshop](../event-storming-workshop.md) - Business rules involving value objects
