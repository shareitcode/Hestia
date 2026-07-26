# AccessibilityNeeds

**Purpose**: Special accessibility requirements

## Attributes
- `mobilityAssistance`: Boolean (wheelchair, walker, etc.)
- `dietaryNeeds`: Array of DietaryRestriction
- `medicalNeeds`: String (optional, max 500 chars)
- `other`: String (optional, max 500 chars)

## Example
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

## Related Documentation
- [DietaryRestriction](./dietary-restriction.md)
- [Value Objects Overview](./README.md)
