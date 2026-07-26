# DietaryRestriction

**Purpose**: Represents special dietary needs or allergies

## Attributes
- `type`: DietaryType enum (required)
- `description`: String (optional, max 500 chars)
- `severity`: Severity enum (INFO, WARNING, CRITICAL)

## Enums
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

## Example
```json
{
  "type": "NUT_ALLERGY",
  "description": "Severe peanut and tree nut allergy",
  "severity": "CRITICAL"
}
```

---

## Related Documentation
- [AllergenInfo](./allergen-info.md) - Separate concept for specific food allergens (EU-14 list)
- [Value Objects Overview](./README.md)
