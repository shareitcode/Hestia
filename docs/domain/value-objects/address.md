# Address

**Purpose**: Represents a physical location

## Attributes
- `street`: String (optional, max 200 chars)
- `city`: String (required, max 100 chars)
- `postalCode`: String (optional, max 20 chars)
- `region`: String (optional, max 100 chars) - State/Province/Region
- `country`: String (required, ISO 3166 country code)
- `latitude`: Decimal (optional, -90 to 90)
- `longitude`: Decimal (optional, -180 to 180)

## Methods
- `format()`: Format as single-line string
- `formatMultiline()`: Format as multi-line address
- `distance(otherAddress)`: Calculate distance in km

## Example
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

## Related Documentation
- [Value Objects Overview](./README.md)
