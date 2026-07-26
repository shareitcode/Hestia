# AccessibilityNeeds

**Purpose**: Special accessibility requirements

## Attributes
- `mobilityAssistance`: Boolean (wheelchair, walker, etc.)
- `medicalNeeds`: String (optional, max 500 chars)
- `other`: String (optional, max 500 chars)

> **Note**: Dietary needs are **not** duplicated here — they are tracked on the owning entity's own `dietaryRestrictions` field ([DietaryRestriction](./dietary-restriction.md)) and `allergens` field ([AllergenInfo](./allergen-info.md)) to avoid two places of truth for the same information.

## Example
```json
{
  "mobilityAssistance": true,
  "medicalNeeds": "Requires ground-floor accommodation",
  "other": "Service dog accompanying"
}
```

---

## Related Documentation
- [DietaryRestriction](./dietary-restriction.md) - Tracked separately on the owning entity
- [AllergenInfo](./allergen-info.md) - Tracked separately on the owning entity
- [Value Objects Overview](./README.md)
