# Meal Entity

## Overview
The Meal entity represents a scheduled dining event during a cousinade, such as Friday Dinner, Saturday Breakfast, or Sunday Brunch. It manages meal planning, catering menus, guest voting, food contributions, dietary accommodations, and quantity calculations for accurate provisioning.

## Attributes

| Name | Type | Required | Default | Constraints | Description |
|------|------|----------|---------|-------------|-------------|
| id | [MealId](../value-objects/meal-id.md) | Yes | Auto-generated | Unique identifier | Primary key |
| eventId | [EventId](../value-objects/event-id.md) | Yes | - | Valid Event ID | Associated event |
| name | String | Yes | - | 3-100 chars | Meal name/title |
| mealTime | [MealTime](../value-objects/meal-time.md) | Yes | - | Date within event dates; time valid | Scheduled date, time, and meal type category (breakfast/lunch/dinner/etc.) |
| location | String | No | null | Max 200 chars | Where meal takes place |
| description | String | No | null | Max 1000 chars | Meal details/theme |
| isOptional | Boolean | Yes | false | - | Attendance optional |
| cateringBudget | [Money](../value-objects/money.md) | No | null | amount >= 0 | Budget allocated |
| estimatedAttendees | Integer | No | null | >= 0 | Expected guest count |
| actualAttendees | Integer | No | null | >= 0 | Final count (post-event) |
| status | Enum | Yes | PLANNING | See States | Meal planning status |
| menuPublished | Boolean | Yes | false | - | Menu visible to guests |
| votingEnabled | Boolean | Yes | true | - | Guests can vote |
| votingDeadline | DateTime | No | null | < mealTime | Voting cutoff |
| contributionsEnabled | Boolean | Yes | true | - | Guests can bring items |
| portionStandards | JSON | No | Default | Valid schema | Serving sizes config |
| dietaryAccommodations | JSON | No | {} | Valid schema | Special diet tracking |
| notes | String | No | null | Max 2000 chars | Organizer notes |
| cateringLockedAt | DateTime | No | null | - | Timestamp when catering was automatically locked at RSVP deadline |
| lockedQuantitiesSnapshot | Array of `{ item: String, quantity: [Quantity](../value-objects/quantity.md) }` | No | null | Valid schema | Frozen quantity snapshot taken at catering lock time — used for shopping list and cost calculations |
| createdAt | DateTime | Yes | Current time | - | Creation timestamp |
| updatedAt | DateTime | Yes | Current time | - | Last modification timestamp |

### Meal Type Options
- BREAKFAST: Morning meal (7-10 AM)
- BRUNCH: Late morning/early afternoon (10 AM-2 PM)
- LUNCH: Midday meal (12-2 PM)
- SNACK: Light snack/appetizers (variable time)
- DINNER: Evening meal (6-10 PM)
- LATE_NIGHT: After-dinner snacks (21:00+)

### Portion Standards (Default JSON)
```json
{
  "adults": {
    "protein": { "grams": 200, "unit": "g" },
    "carbs": { "grams": 150, "unit": "g" },
    "vegetables": { "grams": 150, "unit": "g" },
    "fruits": { "grams": 100, "unit": "g" },
    "drinks_non_alcoholic": { "count": 2 },
    "drinks_alcoholic": { "count": 2 }
  },
  "children": {
    "protein": { "grams": 100, "unit": "g" },
    "carbs": { "grams": 100, "unit": "g" },
    "vegetables": { "grams": 75, "unit": "g" },
    "fruits": { "grams": 75, "unit": "g" },
    "drinks_non_alcoholic": { "count": 2 },
    "drinks_alcoholic": { "count": 0 }
  }
}
```

## States/Lifecycle

```
PLANNING → MENU_READY → VOTING_OPEN → VOTING_CLOSED → FINALIZED → COMPLETED
     ↓
CANCELLED
```

### State Definitions
- **PLANNING**: Initial state, organizer planning meal
- **MENU_READY**: Catering menu items added
- **VOTING_OPEN**: Guests can vote on menu items
- **VOTING_CLOSED**: Voting deadline passed, tallying results
- **FINALIZED**: Final quantities ordered, menu locked
- **COMPLETED**: Meal has been served
- **CANCELLED**: Meal cancelled

### State Transitions
- PLANNING → MENU_READY: When organizer adds menu items
- MENU_READY → VOTING_OPEN: When votingEnabled = true and menuPublished = true
- VOTING_OPEN → VOTING_CLOSED: At votingDeadline or manual close
- VOTING_CLOSED → FINALIZED: Automatically triggered at RSVP deadline (same cutoff as event.rsvpDeadline) — no manual action required
- FINALIZED → COMPLETED: After meal is served
- Any → CANCELLED: Organizer cancels meal

## Business Rules

### BR-M-001: Meal Scheduling
- mealTime.date must be within event date range
- Multiple meals can occur on same day
- mealTime.time must be reasonable for mealTime.mealType:
  - BREAKFAST: 6-11 AM
  - LUNCH: 11 AM-3 PM
  - DINNER: 5-11 PM

### BR-M-002: Attendance Tracking
- estimatedAttendees calculated from RSVP meal preferences
- Two scenarios always shown side by side: confirmed only (ACCEPTED + LATE_RESPONSE) vs. with buffer (+ NO_RESPONSE)
- Guests specify meal-by-meal attendance in RSVP
- actualAttendees recorded post-event for historical tracking
- At RSVP deadline: catering quantities are automatically locked into lockedQuantitiesSnapshot (status → FINALIZED)

### BR-M-003: Menu Management
- Meal can have multiple menu items (from caterer)
- Menu items organized by category (Starters, Mains, Sides, Desserts, Drinks)
- Each item has: name, description, price, allergen info
- Items can be marked vegetarian, vegan, gluten-free, etc.

### BR-M-004: Voting System
- Guests vote on menu items they like
- Can vote for multiple items per category
- Can select "None of these" with suggestion field
- Voting results influence quantity orders
- Popular items (>60% votes) ordered in larger quantities

### BR-M-005: Guest Contributions
- Guests can declare what they're bringing from home — all contribution slots are open (no exclusive or unique claims)
- Any family member can bring any item; multiple contributors for the same item are allowed
- When a guest claims a slot already taken by others, they see a count-only warning: e.g., "2 people are already bringing wine" — no contributor names shown to guests
- The organizer sees the full contributor list with names for each item, enabling coordination if needed
- Contributions tracked by category and quantity; system subtracts contributions from catering needs

### BR-M-006: Quantity Calculation
- Automatic calculation based on:
  - Confirmed attendees (ACCEPTED + LATE_RESPONSE RSVPs)
  - Buffer attendees (NO_RESPONSE RSVPs)
  - Adult vs. children ratio (different portions)
  - Meal type (breakfast < lunch < dinner quantities)
  - Portion standards (configurable)
- Output: min-max range (confirmed - with buffer)

### BR-M-007: Dietary Accommodations
- Track dietary restrictions from all RSVPs
- Count vegetarian, vegan, gluten-free, etc. per meal
- Alert organizer if dietary needs not covered by menu
- Ensure each dietary group has sufficient options

### BR-M-008: Cost Tracking
- cateringBudget is allocated amount
- Total catering cost calculated from selected items × quantities
- Guest contributions can offset costs (optional tracking)
- Show both confirmed cost and with-buffer cost

### BR-M-009: Automatic Catering Lock at RSVP Deadline
- When the event RSVP deadline passes, all meals automatically transition to FINALIZED status
- At the moment of lock: the current confirmed quantity calculations are frozen into lockedQuantitiesSnapshot
- The locked snapshot is immutable — it represents what the organizer committed to order
- Post-lock RSVP changes (LATE_RESPONSE) are tracked but do not modify the snapshot
- cateringLockedAt is set to the RSVP deadline timestamp

### BR-M-010: Shopping List Export
- The organizer can generate a shopping list / order summary from the lockedQuantitiesSnapshot
- Format: per category and item, showing locked quantity, guest contributions, and net order amount
- Example row: "Salmon fillet — locked: 6 kg, contributions: 0 kg, order: 6 kg — €180"
- Export available as printable/shareable format (PDF or similar)
- The organizer places the actual catering order manually (no system integration with caterers in MVP)

### BR-M-011: Food Units and Contribution Portions
- Menu items and Guest contributions use an explicitly selected unit: kilograms, grams, litres, pieces, or portions.
- Entered quantities in pieces and portions are whole numbers; menu quantities per adult may be zero, while contribution quantities must be positive. Age-weighted calculated quantities may be fractional.
- Every contribution in pieces specifies a positive whole number of portions per piece. The total portions equal the piece count multiplied by portions per piece.
- A linked contribution in pieces reduces a menu item measured in portions by its calculated total portions; when the item is measured in pieces, its piece count is used. Portions cannot be converted back to pieces without a convention.
- Convert grams and kilograms when subtracting linked eligible contributions. Do not subtract incomparable or unmatched quantities; show them separately.
- Product-specific weight per portion and the presentation of catering weight alongside its portion convention remain open decisions. Do not infer a weight-to-portion conversion until they are defined.

## Relationships

### Many-to-One
- **Meal → Event**: Many meals belong to one event

### One-to-Many
- **Meal → Menu Items**: One meal has many menu items
- **Meal → Votes**: One meal has many guest votes
- **Meal → Contributions**: One meal has many guest contributions
- **Meal → Attendances**: One meal has many attendance records (from RSVPs)

### Many-to-Many
- **Meal ↔ Users** (attendees): Through RSVP meal preferences
- **Meal ↔ Menu Items** (votes): Through voting system

## Calculated Fields

### confirmedAttendees
- Count of attendees with ACCEPTED or LATE_RESPONSE status
- Filtered by RSVP mealPreferences for this meal
- Calculation: `COUNT(users) WHERE rsvp.status IN ('ACCEPTED', 'LATE_RESPONSE') AND mealPreferences[mealId] = true`

### bufferAttendees
- Count including NO_RESPONSE RSVPs
- Calculation: `COUNT(users) WHERE rsvp.status IN ('ACCEPTED', 'LATE_RESPONSE', 'NO_RESPONSE') AND (mealPreferences[mealId] = true OR status = 'NO_RESPONSE')`

### attendeeBreakdown
- Adults vs. children count
- Calculation: `SUM(rsvp.adultsCount), SUM(rsvp.childrenCount) WHERE attending this meal`

### totalCateringCost
- Sum of all menu items × quantities
- Calculation: `SUM(menuItem.price × menuItem.orderedQuantity)`

### costPerPerson
- Average cost per attendee
- Calculation: `totalCateringCost / confirmedAttendees`
- Also show with buffer: `totalCateringCost / bufferAttendees`

### dietaryBreakdown
- Count of each dietary restriction
- Example: `{ "vegetarian": 8, "vegan": 3, "gluten-free": 5, "lactose-intolerant": 2 }`

### votingParticipation
- Percentage of invited guests who voted
- Calculation: `(votedCount / invitedCount) * 100`

### contributionsCoverage
- Percentage of needs covered by guest contributions
- By category (e.g., desserts 80% covered, drinks 40%)

### quantityRecommendation
- Auto-calculated quantities needed
- Format: `{ "category": "Mains", "needed": "25-30 servings", "have": "0", "order": "25-30" }`

## Validation Rules

### VR-M-001: Name Validation
- Required field
- Length: 3-100 characters
- Should be descriptive (e.g., "Friday Welcome Dinner", "Saturday Breakfast")

### VR-M-002: Date/Time Validation
- mealTime.date must be within event.dateRange (event.dateRange.startDate and event.dateRange.endDate)
- mealTime.time should align with mealTime.mealType expectations
- If votingDeadline set, must be < mealTime's combined date/time

### VR-M-003: Budget Validation
- If set, cateringBudget.amount must be >= 0
- Warning if totalCateringCost > cateringBudget.amount
- Recommended buffer: 10-15% over estimated cost

### VR-M-004: Attendee Count Validation
- estimatedAttendees should be <= event.maxAttendees
- actualAttendees recorded post-event, can differ from estimate
- Used for future event planning

### VR-M-005: Portion Standards Validation
- Must be valid JSON matching schema
- Positive values for all quantities
- Children portions typically 50-70% of adult portions

### VR-M-006: Location Validation
- Optional but recommended
- Max 200 characters
- Can be house name, restaurant, outdoor venue

## Domain Events

### MealCreated
```json
{
  "eventType": "MealCreated",
  "aggregateId": "uuid",
  "timestamp": "2024-02-20T10:00:00Z",
  "data": {
    "mealId": "uuid",
    "eventId": "uuid",
    "name": "Saturday Dinner",
    "mealTime": {
      "date": "2024-07-13",
      "time": "19:00",
      "mealType": "DINNER"
    }
  }
}
```

### MenuPublished
```json
{
  "eventType": "MenuPublished",
  "aggregateId": "uuid",
  "timestamp": "2024-03-01T11:00:00Z",
  "data": {
    "mealId": "uuid",
    "menuItemCount": 15,
    "categories": ["Starters", "Mains", "Sides", "Desserts", "Drinks"],
    "votingEnabled": true,
    "votingDeadline": "2024-06-20T23:59:59Z"
  }
}
```

### VotingCompleted
```json
{
  "eventType": "VotingCompleted",
  "aggregateId": "uuid",
  "timestamp": "2024-06-21T00:00:00Z",
  "data": {
    "mealId": "uuid",
    "totalVotes": 28,
    "participation": 80.0,
    "topItems": [
      { "itemId": "uuid", "name": "Grilled Salmon", "votes": 22 },
      { "itemId": "uuid", "name": "Vegetarian Lasagna", "votes": 18 }
    ]
  }
}
```

### ContributionAdded
```json
{
  "eventType": "ContributionAdded",
  "aggregateId": "uuid",
  "timestamp": "2024-06-15T14:00:00Z",
  "data": {
    "contributionId": "uuid",
    "mealId": "uuid",
    "userId": "uuid",
    "category": "Desserts",
    "item": "Apple Pie",
    "quantity": 2,
    "servings": 16
  }
}
```

### MealFinalized
```json
{
  "eventType": "MealFinalized",
  "aggregateId": "uuid",
  "timestamp": "2024-06-25T10:00:00Z",
  "data": {
    "mealId": "uuid",
    "confirmedAttendees": 28,
    "bufferAttendees": 31,
    "totalCost": 450.00,
    "costPerPerson": 16.07,
    "orderPlaced": true,
    "shoppingListGenerated": true
  }
}
```

### CateringOrderLocked
```json
{
  "eventType": "CateringOrderLocked",
  "aggregateId": "uuid",
  "timestamp": "2024-06-29T00:00:01Z",
  "data": {
    "mealId": "uuid",
    "eventId": "uuid",
    "lockedAt": "2024-06-29T00:00:01Z",
    "triggeredBy": "RsvpDeadlinePassed",
    "confirmedAttendees": 28,
    "bufferAttendees": 31,
    "lockedQuantitiesSnapshot": [
      { "item": "protein", "quantity": { "amount": 7.0, "unit": "KILOGRAMS" } },
      { "item": "carbs", "quantity": { "amount": 4.2, "unit": "KILOGRAMS" } },
      { "item": "vegetables", "quantity": { "amount": 4.5, "unit": "KILOGRAMS" } },
      { "item": "desserts", "quantity": { "amount": 30, "unit": "PIECES" } },
      { "item": "wine", "quantity": { "amount": 12, "unit": "LITRES" } }
    ]
  }
}
```

### MealCompleted
```json
{
  "eventType": "MealCompleted",
  "aggregateId": "uuid",
  "timestamp": "2024-07-13T21:00:00Z",
  "data": {
    "mealId": "uuid",
    "actualAttendees": 30,
    "variance": 2,
    "leftoverNotes": "Some salad and bread remaining",
    "feedback": "Everyone loved the salmon!"
  }
}
```

## JSON Examples

### Planning Stage Meal
```json
{
  "id": "meal-12345678-1234-5678-1234-567812345678",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "name": "Friday Welcome Dinner",
  "mealTime": {
    "date": "2024-07-12",
    "time": "19:00:00",
    "mealType": "DINNER"
  },
  "location": "Father's House - Patio",
  "description": "Casual welcome dinner to kick off the weekend. Grilled meats and salads.",
  "isOptional": false,
  "cateringBudget": { "amount": 500.00, "currency": "EUR" },
  "estimatedAttendees": null,
  "actualAttendees": null,
  "status": "PLANNING",
  "menuPublished": false,
  "votingEnabled": true,
  "votingDeadline": null,
  "contributionsEnabled": true,
  "portionStandards": {
    "adults": {
      "protein": { "grams": 250, "unit": "g" },
      "carbs": { "grams": 150, "unit": "g" },
      "vegetables": { "grams": 200, "unit": "g" },
      "drinks_non_alcoholic": { "count": 2 },
      "drinks_alcoholic": { "count": 2 }
    },
    "children": {
      "protein": { "grams": 125, "unit": "g" },
      "carbs": { "grams": 100, "unit": "g" },
      "vegetables": { "grams": 100, "unit": "g" },
      "drinks_non_alcoholic": { "count": 3 },
      "drinks_alcoholic": { "count": 0 }
    }
  },
  "dietaryAccommodations": {},
  "notes": "Check with caterer about vegetarian options",
  "createdAt": "2024-02-20T10:00:00Z",
  "updatedAt": "2024-02-20T10:00:00Z"
}
```

### Voting Open Meal
```json
{
  "id": "meal-23456789-2345-6789-2345-678923456789",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "name": "Saturday Grand Dinner",
  "mealTime": {
    "date": "2024-07-13",
    "time": "19:30:00",
    "mealType": "DINNER"
  },
  "location": "Uncle's House - Dining Hall",
  "description": "Main event dinner with full catered menu. Formal attire optional.",
  "isOptional": false,
  "cateringBudget": { "amount": 800.00, "currency": "EUR" },
  "estimatedAttendees": 30,
  "actualAttendees": null,
  "status": "VOTING_OPEN",
  "menuPublished": true,
  "votingEnabled": true,
  "votingDeadline": "2024-06-20T23:59:59Z",
  "contributionsEnabled": true,
  "portionStandards": {
    "adults": {
      "protein": { "grams": 250, "unit": "g" },
      "carbs": { "grams": 150, "unit": "g" },
      "vegetables": { "grams": 150, "unit": "g" },
      "drinks_non_alcoholic": { "count": 2 },
      "drinks_alcoholic": { "count": 3 }
    },
    "children": {
      "protein": { "grams": 125, "unit": "g" },
      "carbs": { "grams": 100, "unit": "g" },
      "vegetables": { "grams": 100, "unit": "g" },
      "drinks_non_alcoholic": { "count": 3 },
      "drinks_alcoholic": { "count": 0 }
    }
  },
  "dietaryAccommodations": {
    "vegetarian": 8,
    "vegan": 3,
    "gluten_free": 5,
    "lactose_intolerant": 2,
    "nut_allergy": 1
  },
  "notes": "Wine pairings available. Vegetarian main course essential.",
  "createdAt": "2024-02-20T10:05:00Z",
  "updatedAt": "2024-03-01T11:00:00Z"
}
```

### Finalized Meal
```json
{
  "id": "meal-34567890-3456-7890-3456-789034567890",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "name": "Sunday Brunch",
  "mealTime": {
    "date": "2024-07-14",
    "time": "11:00:00",
    "mealType": "BRUNCH"
  },
  "location": "Father's House - Garden",
  "description": "Farewell brunch before everyone departs. Casual and relaxed.",
  "isOptional": true,
  "cateringBudget": { "amount": 400.00, "currency": "EUR" },
  "estimatedAttendees": 25,
  "actualAttendees": null,
  "status": "FINALIZED",
  "menuPublished": true,
  "votingEnabled": false,
  "votingDeadline": "2024-06-25T23:59:59Z",
  "contributionsEnabled": true,
  "portionStandards": {
    "adults": {
      "protein": { "grams": 150, "unit": "g" },
      "carbs": { "grams": 200, "unit": "g" },
      "vegetables": { "grams": 100, "unit": "g" },
      "fruits": { "grams": 150, "unit": "g" },
      "drinks_non_alcoholic": { "count": 3 },
      "drinks_alcoholic": { "count": 1 }
    },
    "children": {
      "protein": { "grams": 75, "unit": "g" },
      "carbs": { "grams": 150, "unit": "g" },
      "vegetables": { "grams": 50, "unit": "g" },
      "fruits": { "grams": 100, "unit": "g" },
      "drinks_non_alcoholic": { "count": 3 },
      "drinks_alcoholic": { "count": 0 }
    }
  },
  "dietaryAccommodations": {
    "vegetarian": 6,
    "vegan": 2,
    "gluten_free": 4
  },
  "notes": "Order placed with caterer. Delivery at 10 AM. Setup in garden.",
  "createdAt": "2024-02-20T10:10:00Z",
  "updatedAt": "2024-06-25T10:00:00Z"
}
```

## Implementation Notes

### Database Schema
> `mealTime` ([MealTime](../value-objects/meal-time.md)) is persisted as normalized `meal_type`/`scheduled_date`/`scheduled_time` columns; `cateringBudget` ([Money](../value-objects/money.md)) is persisted as `catering_budget`/`catering_budget_currency` columns; `lockedQuantitiesSnapshot` (array of [Quantity](../value-objects/quantity.md)) is persisted as JSONB.
> **VO mapping note**: `id`/`*_id` UUID columns map 1:1 to the Identity Value Objects in [Related Value Objects](#related-value-objects) (e.g. `id` → `MealId`, `event_id` → `EventId`). This is a domain-layer typing concern only — the SQL column type stays `UUID`.
```sql
CREATE TABLE meals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  meal_type VARCHAR(30) NOT NULL,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  location VARCHAR(200),
  description TEXT,
  is_optional BOOLEAN NOT NULL DEFAULT FALSE,
  catering_budget DECIMAL(10,2),
  catering_budget_currency VARCHAR(3) DEFAULT 'EUR',
  estimated_attendees INTEGER,
  actual_attendees INTEGER,
  status VARCHAR(20) NOT NULL DEFAULT 'PLANNING',
  menu_published BOOLEAN NOT NULL DEFAULT FALSE,
  voting_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  voting_deadline TIMESTAMP,
  contributions_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  portion_standards JSONB NOT NULL,
  dietary_accommodations JSONB NOT NULL DEFAULT '{}',
  notes TEXT,
  catering_locked_at TIMESTAMP,
  locked_quantities_snapshot JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_meal_type CHECK (meal_type IN (
    'BREAKFAST', 'BRUNCH', 'LUNCH', 'SNACK', 'DINNER', 'LATE_NIGHT'
  )),
  CONSTRAINT valid_status CHECK (status IN (
    'PLANNING', 'MENU_READY', 'VOTING_OPEN', 'VOTING_CLOSED', 'FINALIZED', 'COMPLETED', 'CANCELLED'
  )),
  CONSTRAINT valid_budget CHECK (catering_budget IS NULL OR catering_budget >= 0),
  CONSTRAINT valid_attendees CHECK (
    estimated_attendees IS NULL OR estimated_attendees >= 0
  )
);

-- Menu items (catering options)
CREATE TABLE meal_menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_id UUID NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  category VARCHAR(50) NOT NULL,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  price_per_unit DECIMAL(10,2) NOT NULL,
  unit_type VARCHAR(50) NOT NULL,
  allergens TEXT[],
  dietary_tags TEXT[],
  image_url VARCHAR(1000),
  vote_count INTEGER NOT NULL DEFAULT 0,
  ordered_quantity INTEGER DEFAULT 0,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Guest votes on menu items
CREATE TABLE meal_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_id UUID NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  menu_item_id UUID NOT NULL REFERENCES meal_menu_items(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  voted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (menu_item_id, user_id)
);

-- Guest contributions (bringing food)
CREATE TABLE meal_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_id UUID NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  category VARCHAR(50) NOT NULL,
  item_name VARCHAR(200) NOT NULL,
  quantity INTEGER NOT NULL,
  servings INTEGER,
  unit VARCHAR(50),
  status VARCHAR(20) NOT NULL DEFAULT 'TENTATIVE',
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_quantity CHECK (quantity > 0),
  CONSTRAINT valid_status CHECK (status IN ('TENTATIVE', 'CONFIRMED', 'CANCELLED'))
);

CREATE INDEX idx_meals_event ON meals(event_id);
CREATE INDEX idx_meals_schedule ON meals(scheduled_date, scheduled_time);
CREATE INDEX idx_menu_items_meal ON meal_menu_items(meal_id);
CREATE INDEX idx_votes_meal ON meal_votes(meal_id);
CREATE INDEX idx_votes_user ON meal_votes(user_id);
CREATE INDEX idx_contributions_meal ON meal_contributions(meal_id);
CREATE INDEX idx_contributions_user ON meal_contributions(user_id);
```

### Attendance Calculation
```sql
-- Confirmed attendees for a meal
SELECT 
  m.id,
  m.name,
  COUNT(DISTINCT r.user_id) + SUM(r.guest_count) as confirmed_attendees,
  SUM(CASE WHEN r.adults_count > 0 THEN r.adults_count ELSE 1 END) as adults,
  SUM(r.children_count) as children
FROM meals m
JOIN rsvps r ON r.event_id = m.event_id
WHERE m.id = ?
  AND r.status IN ('ACCEPTED', 'LATE_RESPONSE')
  AND r.meal_preferences->m.id::text = 'true'
GROUP BY m.id;
```

### Quantity Calculator
```javascript
function calculateMealQuantities(meal, attendees) {
  const { adults, children } = attendees;
  const standards = meal.portionStandards;
  
  return {
    protein: {
      min: (adults * standards.adults.protein.grams + 
            children * standards.children.protein.grams) / 1000,
      max: (adultsWithBuffer * standards.adults.protein.grams + 
            childrenWithBuffer * standards.children.protein.grams) / 1000,
      unit: 'kg'
    },
    // ... similar for other categories
  };
}
```

### Shopping List Generator
- Group menu items by category
- Calculate quantities based on confirmed + buffer
- Subtract guest contributions
- Format: "Salmon fillet: 5-6 kg (need 6kg, have 0kg, order 5-6kg)"
- Include cost range: "€450-530"
- Export as PDF or send to caterer API

### Performance Considerations
- Denormalize vote counts on menu items
- Cache meal lists per event (TTL: 10 minutes)
- Use database views for attendance calculations
- Background job to update dietary accommodations daily
- Index meal schedules for timeline queries

## Related Entities
- [Event](./event.md) - Event these meals belong to
- [RSVP](./rsvp.md) - Attendance tracking per meal
- [User](./user.md) - Guests voting and contributing
- [Expense](./expense.md) - Catering costs

## Related Value Objects
- [MealTime](../value-objects/meal-time.md) - `mealTime`
- [Money](../value-objects/money.md) - `cateringBudget`
- [Quantity](../value-objects/quantity.md) - Used within `lockedQuantitiesSnapshot`
- [MealId](../value-objects/meal-id.md) - `id`
- [EventId](../value-objects/event-id.md) - `eventId`
- [MealMenuItemId](../value-objects/meal-menu-item-id.md) - MealMenuItem sub-entity primary key
- [MealVoteId](../value-objects/meal-vote-id.md) - MealVote sub-entity primary key
- [MealContributionId](../value-objects/meal-contribution-id.md) - MealContribution sub-entity primary key
