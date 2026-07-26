# AllergenInfo

**Purpose**: Represents a specific food allergen and its severity for an individual, using the regulatory allergen list (distinct from `DietaryRestriction`, which models dietary patterns/preferences)

## Attributes
- `type`: AllergenType enum (required)
- `severity`: Severity enum (INFO, WARNING, CRITICAL)

## Enums
**AllergenType** (see [Enums](../enums.md#allergentype) — matches the EU-14 allergen labeling list):
- PEANUTS
- TREE_NUTS
- MILK
- EGGS
- FISH
- SHELLFISH
- SOY
- WHEAT
- SESAME
- MUSTARD
- CELERY
- LUPIN
- SULFITES

**Severity**:
- INFO - Mild sensitivity (can tolerate small amounts)
- WARNING - Moderate allergy (should avoid, non-life-threatening reaction)
- CRITICAL - Severe/anaphylactic allergy (must never be present)

## Example
```json
{
  "type": "PEANUTS",
  "severity": "CRITICAL"
}
```

---

## Related Documentation
- [DietaryRestriction](./dietary-restriction.md) - Dietary patterns/preferences (separate concept from allergens)
- [Value Objects Overview](./README.md)
