# Event Entity

## Overview
The Event entity represents a cousinade (family reunion) gathering. It serves as the root aggregate for organizing multi-day weekend family events with 30+ attendees including parents, siblings, aunts, uncles, cousins, and their guests.

## Attributes

| Name | Type | Required | Default | Constraints | Description |
|------|------|----------|---------|-------------|-------------|
| id | [EventId](../value-objects/event-id.md) | Yes | Auto-generated | Unique identifier | Primary key |
| name | String | Yes | - | 3-200 chars | Event name/title |
| description | String | No | null | Max 2000 chars | Detailed event description |
| dateRange | [DateRange](../value-objects/date-range.md) | Yes | - | `startDate` future date, `endDate` >= `startDate` | Event start/end dates |
| location | String | Yes | - | 3-500 chars | Venue location |
| imageUrl | String | No | null | Valid URL | Event banner/image |
| rsvpDeadline | DateTime | Yes | - | < dateRange.startDate | RSVP response deadline |
| status | Enum | Yes | DRAFT | See States | Event lifecycle status |
| organizerId | [UserId](../value-objects/user-id.md) | Yes | - | Valid User ID | Primary event organizer |
| createdAt | DateTime | Yes | Current time | - | Creation timestamp |
| updatedAt | DateTime | Yes | Current time | - | Last modification timestamp |
| budget | [Money](../value-objects/money.md) | No | null | amount >= 0 | Total event budget |
| maxAttendees | Integer | No | null | > 0 | Maximum capacity (if any) |
| reminderSchedule | JSON | No | Default schedule | Valid schedule | Automatic reminder configuration |
| lateRsvpWindowDays | Integer | No | 7 | 1–30 | Number of calendar days before event start that defines the last day for NO_RESPONSE guests to submit a late RSVP |
| ageTierConfig | JSON | No | See defaults | Valid schema | Age tier thresholds and cost percentages for meal planning and cost splitting |

## States/Lifecycle

```
DRAFT → PUBLISHED → ACTIVE → COMPLETED → ARCHIVED
          ↓
        CANCELLED
```

### State Definitions
- **DRAFT**: Event created but not yet published to attendees
- **PUBLISHED**: Invitations sent, RSVPs being collected
- **ACTIVE**: Event is currently happening
- **COMPLETED**: Event has finished
- **CANCELLED**: Event was cancelled before completion
- **ARCHIVED**: Historical event, read-only

### State Transitions
- DRAFT → PUBLISHED: When organizer sends invitations
- PUBLISHED → ACTIVE: On event start date
- ACTIVE → COMPLETED: On event end date
- COMPLETED → ARCHIVED: After 30 days or manually
- DRAFT/PUBLISHED → CANCELLED: Manual cancellation
- CANCELLED → PUBLISHED: Can reactivate cancelled events in draft

## Business Rules

### BR-E-001: Date Validation
- End date must be on or after start date
- RSVP deadline must be before start date
- Event duration should not exceed 14 days (warning only)

### BR-E-002: Multi-Day Weekend Events
- Events typically span 2-4 days (Friday-Sunday)
- System should support day-by-day and meal-by-meal tracking

### BR-E-003: RSVP Deadline Management
- RSVP deadline must be at least 1 day before event start
- The Organizer selects an RSVP deadline **date**, not a time. Responses are on time through the end of that date in the event's local time zone; a timestamp may be stored internally for deadline calculations.
- Recommended: 7-14 days before event
- Automatic status updates occur at deadline: PENDING → NO_RESPONSE, catering quantities locked
- After the deadline, existing RSVPs are locked — NO_RESPONSE guests can still submit a limited LATE_RESPONSE within the lateRsvpWindowDays window
- The late RSVP cutoff date is `event.startDate - lateRsvpWindowDays` calendar days; a first-time late response is accepted after the RSVP deadline through the end of that cutoff date, inclusive
- Event validation must ensure the end of the late RSVP cutoff date is after the RSVP deadline

### BR-E-004: Organizer Requirements
- Event must have at least one organizer
- Organizer must be a registered user
- Organizers can delegate permissions to co-organizers

### BR-E-005: Capacity Management
- If maxAttendees is set, cannot accept RSVPs beyond capacity
- System should show available spots
- "No Response" buffer not counted against capacity

### BR-E-006: Reminder Schedule Configuration
- Reminders sent at: 2 weeks before, 1 week before, 3 days before deadline
- Organizer can customize reminder timing
- Minimum 1 day between reminders

### BR-E-007: Age Tier Configuration
- ageTierConfig defines three age tiers used for meal quantity and cost calculation
- Defaults: free (< 6 years), child (6–11 years, 50% adult rate), adult (12+ years, 100%)
- Organizer can override all thresholds and the child percentage per event
- Attendee ages are captured at RSVP time and used throughout planning and cost calculations

### BR-E-008: Catering Auto-Lock at RSVP Deadline
- When the RSVP deadline passes, catering quantities for all meals are automatically locked (status → FINALIZED)
- A locked quantities snapshot is stored per meal — this is the baseline for the shopping list and cost calculations
- No manual trigger required; the lock is a side effect of the deadline event

### BR-E-009: Guest List Import from Previous Event
- When creating a new event, the organizer can import the attendee list from a previous event as a starting point
- The imported list is a suggestion only — imported attendees are NOT automatically invited
- Each new event requires a fresh invitation cycle (organizer reviews and sends new invitations)

### BR-E-010: Align Event and Meal Dates When Rescheduling
- When an Organizer changes the start date of an event in a lifecycle state where date edits are allowed, automatically adjust the end date to preserve the currently displayed date range's inclusive number of calendar days.
- The new end date is `newStartDate + (oldEndDate - oldStartDate)` calendar days. For example, an event from 2027-01-01 through 2027-01-03 moved to 2027-02-15 ends on 2027-02-17. A one-day event remains one day.
- The Organizer can manually change the end date; subsequent start-date changes use the currently displayed dates, including unsaved edits. If the previous displayed range is incomplete or invalid, leave the end date unchanged and show a validation message.
- Every scheduled meal moves by the same calendar-day offset as the event start date changes; its local scheduled time is preserved.
- The event date range and all affected meal dates are validated and saved atomically. If the change is invalid, no event or meal dates are changed.
- RSVPs, meal attendance, menu items, votes, and contributions remain linked to the same meals; rescheduling does not recreate or discard them.
- This rule does not override lifecycle restrictions: start/end date edits remain unavailable after event publication where BR/E2-04 locks them.

## Relationships

### One-to-Many
- **Event → Invitations**: One event has many invitations
- **Event → RSVPs**: One event has many RSVP responses
- **Event → Accommodations**: One event has many accommodation options
- **Event → Meals**: One event has many scheduled meals
- **Event → Expenses**: One event has many expense records

### Many-to-One
- **Event → User** (organizer): Many events belong to one organizer

### Many-to-Many
- **Event → Users** (co-organizers): Events can have multiple co-organizers
- **Event → Users** (attendees): Through RSVP relationship

## Calculated Fields

### attendeeCount
- **Confirmed**: Count of RSVPs with status ACCEPTED or LATE_RESPONSE
- **WithBuffer**: Confirmed + NO_RESPONSE count
- Calculation: `SELECT COUNT(*) FROM rsvps WHERE eventId = ? AND status IN ('ACCEPTED', 'LATE_RESPONSE')`

### responseRate
- Percentage of invitations that received responses
- Calculation: `(Responded / Total Invitations) * 100`
- Formula: `((ACCEPTED + DECLINED + LATE_RESPONSE) / Total) * 100`

### pendingCount
- Number of invitations without response before deadline
- Status: PENDING
- Becomes 0 after deadline (converted to NO_RESPONSE)

### noResponseCount
- Number of non-responsive guests after deadline
- Status: NO_RESPONSE
- These might still attend (buffer count)

### daysUntilDeadline
- Calculation: `rsvpDeadline - currentDate`
- Negative if past deadline

### daysUntilEvent
- Calculation: `dateRange.startDate - currentDate`

### totalBudgetSpent
- Sum of all expenses (must share `budget.currency`)
- Calculation: `SUM(expenses.amount.amount) WHERE eventId = ? AND expenses.amount.currency = budget.currency`

### budgetRemaining
- Calculation: `budget.subtract(Money(totalBudgetSpent, budget.currency))`
- Null if budget not set

## Validation Rules

### VR-E-001: Name Validation
- Required field
- Length: 3-200 characters
- Cannot contain only whitespace
- No special characters except: -.,!&'

### VR-E-002: Date Validation
- `dateRange` required
- Enforced by [DateRange](../value-objects/date-range.md) validation (endDate >= startDate)
- `dateRange.startDate` should be in the future for new events

### VR-E-003: Location Validation
- Required field
- Length: 3-500 characters
- Should contain actual location information

### VR-E-004: RSVP Deadline Validation
- Required field
- Must be before `dateRange.startDate`
- Should be at least 24 hours before start
- Recommended: 7-30 days before start
- The end of `dateRange.startDate - lateRsvpWindowDays` must be after `rsvpDeadline`

### VR-E-005: Image URL Validation
- If provided, must be valid HTTP(S) URL
- Should point to image format (jpg, png, gif, webp)
- Recommended size: Max 5MB, 1200x630px

### VR-E-006: Status Transition Validation
- Cannot transition to ACTIVE before `dateRange.startDate`
- Cannot transition to COMPLETED before `dateRange.endDate`
- Cannot modify ARCHIVED events

## Domain Events

### EventCreated
```json
{
  "eventType": "EventCreated",
  "aggregateId": "uuid",
  "timestamp": "2024-02-20T10:00:00Z",
  "data": {
    "eventId": "uuid",
    "name": "Summer Cousinade 2024",
    "dateRange": {
      "startDate": "2024-07-12",
      "endDate": "2024-07-14"
    },
    "organizerId": "uuid"
  }
}
```

### EventPublished
```json
{
  "eventType": "EventPublished",
  "aggregateId": "uuid",
  "timestamp": "2024-02-20T10:30:00Z",
  "data": {
    "eventId": "uuid",
    "invitationCount": 35,
    "rsvpDeadline": "2024-06-28T23:59:59Z"
  }
}
```

### RsvpDeadlinePassed
```json
{
  "eventType": "RsvpDeadlinePassed",
  "aggregateId": "uuid",
  "timestamp": "2024-06-29T00:00:00Z",
  "data": {
    "eventId": "uuid",
    "confirmedCount": 28,
    "declinedCount": 4,
    "noResponseCount": 3,
    "responseRate": 91.4
  }
}
```

### EventStarted
```json
{
  "eventType": "EventStarted",
  "aggregateId": "uuid",
  "timestamp": "2024-07-12T00:00:00Z",
  "data": {
    "eventId": "uuid",
    "finalAttendeeCount": 30
  }
}
```

### EventCompleted
```json
{
  "eventType": "EventCompleted",
  "aggregateId": "uuid",
  "timestamp": "2024-07-14T23:59:59Z",
  "data": {
    "eventId": "uuid",
    "actualAttendees": 30,
    "totalExpenses": 1250.50
  }
}
```

### CateringAutoLocked
```json
{
  "eventType": "CateringAutoLocked",
  "aggregateId": "uuid",
  "timestamp": "2024-06-29T00:00:01Z",
  "data": {
    "eventId": "uuid",
    "triggeredBy": "RsvpDeadlinePassed",
    "mealsLocked": 5,
    "lockedAt": "2024-06-29T00:00:01Z"
  }
}
```

### EventCancelled
```json
{
  "eventType": "EventCancelled",
  "aggregateId": "uuid",
  "timestamp": "2024-05-15T14:30:00Z",
  "data": {
    "eventId": "uuid",
    "reason": "Venue unavailable",
    "notificationsSent": 35
  }
}
```

## JSON Examples

### Complete Event (Published)
```json
{
  "id": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "name": "Summer Cousinade 2024",
  "description": "Our annual summer family reunion at the lake house. Three days of fun, food, and family bonding!",
  "dateRange": {
    "startDate": "2024-07-12",
    "endDate": "2024-07-14"
  },
  "location": "Lac de Sainte-Croix, 04500 Moustiers-Sainte-Marie, France",
  "imageUrl": "https://example.com/events/summer2024-banner.jpg",
  "rsvpDeadline": "2024-06-28T23:59:59Z",
  "status": "PUBLISHED",
  "organizerId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "createdAt": "2024-02-15T10:30:00Z",
  "updatedAt": "2024-02-20T14:45:00Z",
  "budget": {
    "amount": 2000.00,
    "currency": "EUR"
  },
  "maxAttendees": 50,
  "reminderSchedule": {
    "enabled": true,
    "reminders": [
      { "daysBeforeDeadline": 14, "time": "09:00" },
      { "daysBeforeDeadline": 7, "time": "09:00" },
      { "daysBeforeDeadline": 3, "time": "09:00" }
    ]
  },
  "lateRsvpWindowDays": 7,
  "ageTierConfig": {
    "freeTierMaxAge": 5,
    "childTierMaxAge": 11,
    "childCostPercentage": 50
  }
}
```

### Age Tier Config (Default JSON)
```json
{
  "freeTierMaxAge": 5,
  "childTierMaxAge": 11,
  "childCostPercentage": 50
}
```
- **freeTierMaxAge**: guests aged ≤ this value are free (0% food cost, 0% alcohol cost) — default: under 6 (i.e., 0–5)
- **childTierMaxAge**: guests aged ≤ this value and > freeTierMaxAge are at child rate — default: 6–11 (i.e., 6–11)
- **childCostPercentage**: percentage of adult rate applied to child tier — default: 50%
- Guests aged > childTierMaxAge are adult rate (100%)
- All thresholds are organizer-configurable per event

### Minimal Event (Draft)
```json
{
  "id": "f5c4d3e2-6b7a-5f9e-0d8c-2b3c4d5e6f7g",
  "name": "Winter Cousinade 2024",
  "dateRange": {
    "startDate": "2024-12-20",
    "endDate": "2024-12-22"
  },
  "location": "Mountain Chalet, Alps",
  "rsvpDeadline": "2024-12-06T23:59:59Z",
  "status": "DRAFT",
  "organizerId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "createdAt": "2024-09-01T15:20:00Z",
  "updatedAt": "2024-09-01T15:20:00Z"
}
```

## Implementation Notes

### Database Schema
> `dateRange` and `budget` are value objects at the domain layer; persisted as normalized columns below.
> **VO mapping note**: `id`/`organizer_id` UUID columns map 1:1 to [EventId](../value-objects/event-id.md) / [UserId](../value-objects/user-id.md). This is a domain-layer typing concern only — the SQL column type stays `UUID`.
```sql
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  location VARCHAR(500) NOT NULL,
  image_url VARCHAR(1000),
  rsvp_deadline TIMESTAMP NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
  organizer_id UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  budget_amount DECIMAL(10,2),
  budget_currency VARCHAR(3) NOT NULL DEFAULT 'EUR',
  max_attendees INTEGER,
  reminder_schedule JSONB,
  late_rsvp_window_days INTEGER NOT NULL DEFAULT 7,
  age_tier_config JSONB NOT NULL DEFAULT '{"freeTierMaxAge":5,"childTierMaxAge":11,"childCostPercentage":50}',
  CONSTRAINT valid_dates CHECK (end_date >= start_date),
  CONSTRAINT valid_late_rsvp_window CHECK (late_rsvp_window_days BETWEEN 1 AND 30),
  CONSTRAINT valid_deadline CHECK (rsvp_deadline < start_date),
  CONSTRAINT valid_budget CHECK (budget_amount IS NULL OR budget_amount >= 0),
  CONSTRAINT valid_capacity CHECK (max_attendees IS NULL OR max_attendees > 0),
  CONSTRAINT valid_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'ACTIVE', 'COMPLETED', 'CANCELLED', 'ARCHIVED'))
);

CREATE INDEX idx_events_organizer ON events(organizer_id);
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_events_dates ON events(start_date, end_date);
CREATE INDEX idx_events_deadline ON events(rsvp_deadline);
```

### Aggregate Root Considerations
- Event is the aggregate root for all event-related entities
- All modifications to Invitations, RSVPs, Accommodations, Meals, and Expenses should go through Event
- Use domain events to maintain consistency
- Implement optimistic locking for concurrent updates

### Caching Strategy
- Cache event list for organizer dashboard (TTL: 5 minutes)
- Cache event details (TTL: 15 minutes)
- Invalidate cache on updates
- Real-time updates for attendee counts via WebSocket

### Performance Considerations
- Use database views for calculated fields (attendeeCount, responseRate)
- Denormalize frequently accessed counts
- Implement pagination for event lists
- Use background jobs for reminder processing

## Related Entities
- [User](./user.md) - Event organizers and attendees
- [Invitation](./invitation.md) - Sent to potential attendees
- [RSVP](./rsvp.md) - Attendance responses
- [Accommodation](./accommodation.md) - Lodging arrangements
- [Meal](./meal.md) - Food planning and scheduling
- [Expense](./expense.md) - Cost tracking and sharing

## Related Value Objects
- [DateRange](../value-objects/date-range.md) - `dateRange`
- [Money](../value-objects/money.md) - `budget`
- [EventId](../value-objects/event-id.md) - `id`
- [UserId](../value-objects/user-id.md) - `organizerId`
