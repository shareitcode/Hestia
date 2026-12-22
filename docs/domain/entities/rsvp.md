# RSVP Entity

## Overview
The RSVP (Répondez S'il Vous Plaît) entity represents an attendee's response to an event invitation. It captures attendance confirmation, guest count, arrival/departure times, dietary needs, and special requirements. The RSVP is central to planning accommodations, meals, and overall event logistics.

## Attributes

| Name | Type | Required | Default | Constraints | Description |
|------|------|----------|---------|-------------|-------------|
| id | [RsvpId](../value-objects/rsvp-id.md) | Yes | Auto-generated | Unique identifier | Primary key |
| invitationId | [InvitationId](../value-objects/invitation-id.md) | Yes | - | Valid Invitation ID | Associated invitation |
| eventId | [EventId](../value-objects/event-id.md) | Yes | - | Valid Event ID | Associated event |
| userId | [UserId](../value-objects/user-id.md) | Yes | - | Valid User ID | Responding user |
| status | Enum | Yes | PENDING | See States | Response status |
| guestCount | Integer | Yes | 0 | >= 0 | Number of additional guests |
| totalAttendees | Integer | Yes | 1 | >= 1 | User + guests (calculated) |
| stayDates | [DateRange](../value-objects/date-range.md) | No | null | `startDate` >= event.startDate, `endDate` <= event.endDate | Arrival/departure period |
| dietaryRestrictions | [DietaryRestriction](../value-objects/dietary-restriction.md)[] | No | [] | Max 20 items | Dietary needs for user + guests |
| allergens | [AllergenInfo](../value-objects/allergen-info.md)[] | No | [] | Max 20 items | Allergen information |
| accessibilityNeeds | [AccessibilityNeeds](../value-objects/accessibility-needs.md) | No | null | - | Special accessibility requirements |
| comments | String | No | null | Max 2000 chars | Additional notes or requests |
| submittedAt | DateTime | Yes | Current time | - | When RSVP was submitted |
| modifiedAt | DateTime | No | null | - | Last modification timestamp |
| modificationCount | Integer | Yes | 0 | >= 0 | Number of times RSVP was changed |
| isLateResponse | Boolean | Yes | false | - | Submitted after deadline |
| childrenCount | Integer | No | 0 | >= 0 | Number of children (for meal planning) |
| adultsCount | Integer | No | 1 | >= 1 | Number of adults (for meal planning) |
| mealPreferences | JSON | No | {} | Valid schema | Meal-by-meal attendance |
| accommodationNeeded | Boolean | No | true | - | Needs sleeping arrangements |
| transportationNotes | String | No | null | Max 500 chars | Carpool or travel info |
| createdAt | DateTime | Yes | Current time | - | Creation timestamp |
| updatedAt | DateTime | Yes | Current time | - | Last update timestamp |

## States/Lifecycle

```
PENDING → ACCEPTED → CONFIRMED
   ↓           ↓
DECLINED   NO_RESPONSE → LATE_RESPONSE
```

### State Definitions
- **PENDING**: Invited but hasn't responded yet (before deadline)
- **ACCEPTED**: Confirmed attendance (before deadline)
- **DECLINED**: Confirmed not attending
- **NO_RESPONSE**: Past deadline without response (auto-created)
- **LATE_RESPONSE**: First-time RSVP submitted by a NO_RESPONSE guest after the deadline and within the organizer-configured late RSVP window — limited scope: attendance (coming / not coming) and food contributions only; cannot select from the catering menu (menu choices are locked at the deadline)
- **CONFIRMED**: Final confirmation closer to event (optional state)

### State Transitions
- PENDING → ACCEPTED: User confirms attendance before deadline
- PENDING → DECLINED: User declines before deadline
- PENDING → NO_RESPONSE: Automatic at deadline if no response
- NO_RESPONSE → LATE_RESPONSE: NO_RESPONSE guest submits first-time RSVP after deadline, within late RSVP window
- ACCEPTED → CONFIRMED: Final confirmation (1 week before event)
- **All other transitions are blocked after the RSVP deadline** — submitted RSVPs (ACCEPTED, DECLINED) are locked once the deadline passes

## Business Rules

### BR-R-001: One RSVP Per Invitation
- Each invitation can have exactly one RSVP
- RSVP is created when user responds to invitation
- NO_RESPONSE RSVPs auto-created at deadline

### BR-R-002: Guest Count Validation
- guestCount cannot exceed invitation.maxGuests (if set)
- guestCount + 1 (user) cannot exceed event.maxAttendees capacity
- totalAttendees = 1 (user) + guestCount
- childrenCount + adultsCount should = totalAttendees (when specified)

### BR-R-003: Arrival/Departure Validation
- `stayDates.startDate` must be >= event.startDate
- `stayDates.endDate` must be <= event.endDate
- Enforced by [DateRange](../value-objects/date-range.md) validation (endDate >= startDate)
- Can arrive/depart mid-event (not all days)

### BR-R-004: Late Response Handling
- isLateResponse = true if submittedAt > event.rsvpDeadline
- LATE_RESPONSE applies exclusively to guests who had NO_RESPONSE before the deadline — it is a first-time submission, not a modification
- Late responses are accepted within the organizer-configured late RSVP window (see event.lateRsvpWindowDays)
- LATE_RESPONSE RSVPs are limited in scope: only attendance (coming / not coming) and food contributions can be submitted — catering menu choices are not available

### BR-R-005: NO_RESPONSE Buffer Planning
- NO_RESPONSE RSVPs included in buffer calculations
- Not counted as DECLINED (they might still attend!)
- Organizer plans for two scenarios:
  - Confirmed only (ACCEPTED + LATE_RESPONSE)
  - With buffer (Confirmed + NO_RESPONSE)

### BR-R-006: RSVP Modification Tracking
- Users can update their RSVP only before the RSVP deadline
- After the deadline, submitted RSVPs (ACCEPTED, DECLINED) are locked — the form is disabled with a clear explanatory message
- Nobody (including the organizer) can unlock a submitted RSVP after the deadline
- Track modificationCount for audit
- Store modifiedAt timestamp
- Notify organizer of significant changes (status, guest count)

### BR-R-007: Meal-by-Meal Tracking
- mealPreferences specifies attendance for each meal
- Format: `{ "friday_dinner": true, "saturday_breakfast": true, ... }`
- Enables accurate meal planning and cost calculation
- Optional but highly recommended

### BR-R-008: Children vs. Adults
- childrenCount + adultsCount = totalAttendees
- Different portion sizes for meal planning
- Children typically 50-70% of adult portions
- Age threshold: < 12 years = child

### BR-R-009: Late RSVP Scope Restriction
- LATE_RESPONSE RSVPs can only set: attendance status (attending / not attending) and food contributions
- mealPreferences (catering menu choices) are not available on a LATE_RESPONSE — this field remains empty (`{}`)
- Dietary restrictions can be provided (important for planning)
- All other fields follow the same rules as a normal RSVP

### BR-R-010: Late RSVP Window
- The late RSVP cutoff date is `event.startDate - event.lateRsvpWindowDays` calendar days
- A first-time late RSVP may be submitted after the RSVP deadline through the end of the cutoff date, inclusive
- After the cutoff date, even NO_RESPONSE guests can no longer submit an RSVP — the system shows: "The RSVP period has closed"
- Example: if lateRsvpWindowDays = 7 and event starts July 12, late RSVPs are accepted through July 5

## Relationships

### Many-to-One
- **RSVP → Invitation**: Many RSVPs belong to one invitation (1:1 in practice)
- **RSVP → Event**: Many RSVPs for one event
- **RSVP → User**: Many RSVPs from one user (across events)

### One-to-Many
- **RSVP → Accommodation Bookings**: One RSVP can have multiple bed bookings
- **RSVP → Meal Votes**: One RSVP can vote on multiple menu items
- **RSVP → Contributions**: One RSVP can bring multiple food items

## Calculated Fields

### isConfirmed
- Boolean: status IN ('ACCEPTED', 'LATE_RESPONSE')
- Used for confirmed attendee count
- Calculation: `status IN ('ACCEPTED', 'LATE_RESPONSE')`

### isInBuffer
- Boolean: status = 'NO_RESPONSE'
- Used for buffer planning
- Calculation: `status = 'NO_RESPONSE'`

### nightsStaying
- Number of nights between arrival and departure
- Calculation: `stayDates.duration()`
- Used for accommodation planning

### mealsAttending
- Count of meals user will attend
- Calculation: `COUNT(mealPreferences WHERE value = true)`
- Used for food quantity calculations

### daysBeforeEvent
- Days until event starts
- Calculation: `DAYS_BETWEEN(CURRENT_DATE, event.startDate)`

### responseDelay
- Days between invitation sent and RSVP submitted
- Calculation: `DAYS_BETWEEN(invitation.sentAt, submittedAt)`

### wasPrompt
- Boolean: Did user respond quickly (< 7 days)
- Calculation: `responseDelay <= 7`

## Validation Rules

### VR-R-001: Status Validation
- Required field
- Must be valid enum value
- Status transitions must follow lifecycle rules

### VR-R-002: Guest Count Validation
- Must be >= 0
- Cannot exceed invitation.maxGuests (if set)
- totalAttendees = 1 + guestCount
- Cannot exceed event remaining capacity

### VR-R-003: Date Validation
- If provided, `stayDates.startDate` >= event.startDate
- If provided, `stayDates.endDate` <= event.endDate
- Enforced by [DateRange](../value-objects/date-range.md) validation (endDate >= startDate)
- Recommended to provide for accommodation planning

### VR-R-004: Attendee Breakdown Validation
- If childrenCount or adultsCount provided, both should be provided
- childrenCount + adultsCount should equal totalAttendees
- childrenCount >= 0, adultsCount >= 0

### VR-R-005: Comments Validation
- Optional field
- Max length: 2000 characters
- Plain text, sanitize for XSS

### VR-R-006: Dietary Restrictions Validation
- `dietaryRestrictions`: array of [DietaryRestriction](../value-objects/dietary-restriction.md), max 20 items
- `allergens`: array of [AllergenInfo](../value-objects/allergen-info.md), max 20 items

### VR-R-007: Meal Preferences Validation
- JSON object with meal IDs as keys
- Values: boolean (attending or not)
- Keys must reference valid meal IDs for the event

## Domain Events

### RsvpSubmitted
```json
{
  "eventType": "RsvpSubmitted",
  "aggregateId": "uuid",
  "timestamp": "2024-02-22T09:15:00Z",
  "data": {
    "rsvpId": "uuid",
    "invitationId": "uuid",
    "eventId": "uuid",
    "userId": "uuid",
    "status": "ACCEPTED",
    "totalAttendees": 3,
    "isLateResponse": false,
    "daysBeforeDeadline": 127
  }
}
```

### RsvpModified
```json
{
  "eventType": "RsvpModified",
  "aggregateId": "uuid",
  "timestamp": "2024-03-15T14:30:00Z",
  "data": {
    "rsvpId": "uuid",
    "userId": "uuid",
    "eventId": "uuid",
    "changes": {
      "guestCount": { "old": 2, "new": 3 },
      "stayDates.startDate": { "old": "2024-07-12T18:00", "new": "2024-07-12T15:00" }
    },
    "modificationCount": 2
  }
}
```

### RsvpStatusChanged
```json
{
  "eventType": "RsvpStatusChanged",
  "aggregateId": "uuid",
  "timestamp": "2024-04-10T10:00:00Z",
  "data": {
    "rsvpId": "uuid",
    "userId": "uuid",
    "eventId": "uuid",
    "previousStatus": "ACCEPTED",
    "newStatus": "DECLINED",
    "reason": "Family emergency",
    "impactedAccommodations": ["bed-booking-uuid"],
    "impactedMeals": 6
  }
}
```

### NoResponseRecorded
```json
{
  "eventType": "NoResponseRecorded",
  "aggregateId": "uuid",
  "timestamp": "2024-06-29T00:00:00Z",
  "data": {
    "rsvpId": "uuid",
    "invitationId": "uuid",
    "userId": "uuid",
    "eventId": "uuid",
    "remindersSent": 3,
    "invitationViewed": true
  }
}
```

### LateResponseReceived
```json
{
  "eventType": "LateResponseReceived",
  "aggregateId": "uuid",
  "timestamp": "2024-07-02T16:45:00Z",
  "data": {
    "rsvpId": "uuid",
    "userId": "uuid",
    "eventId": "uuid",
    "status": "LATE_RESPONSE",
    "daysAfterDeadline": 3,
    "totalAttendees": 2,
    "menuSelectionAllowed": false,
    "daysBeforeEventStart": 10
  }
}
```

## JSON Examples

### Accepted RSVP (Before Deadline)
```json
{
  "id": "rsvp-12345678-1234-5678-1234-567812345678",
  "invitationId": "inv-12345678-1234-5678-1234-567812345678",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "userId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "status": "ACCEPTED",
  "guestCount": 2,
  "totalAttendees": 3,
  "stayDates": {
    "startDate": "2024-07-12T15:00:00Z",
    "endDate": "2024-07-14T11:00:00Z"
  },
  "dietaryRestrictions": [
    { "type": "VEGETARIAN", "severity": "INFO" },
    { "type": "LACTOSE_INTOLERANT", "severity": "WARNING" }
  ],
  "allergens": [
    { "type": "PEANUTS", "severity": "CRITICAL" }
  ],
  "accessibilityNeeds": {
    "mobilityAssistance": true,
    "medicalNeeds": "Wheelchair accessible room on ground floor",
    "other": null
  },
  "comments": "Looking forward to it! My kids are excited to see their cousins. We'll arrive Friday afternoon.",
  "submittedAt": "2024-02-22T09:15:00Z",
  "modifiedAt": "2024-03-15T14:30:00Z",
  "modificationCount": 1,
  "isLateResponse": false,
  "childrenCount": 2,
  "adultsCount": 1,
  "mealPreferences": {
    "friday_dinner": true,
    "saturday_breakfast": true,
    "saturday_lunch": true,
    "saturday_dinner": true,
    "sunday_breakfast": true,
    "sunday_brunch": false
  },
  "accommodationNeeded": true,
  "transportationNotes": "Driving from Paris, can offer 2 seats if anyone needs a ride",
  "createdAt": "2024-02-22T09:15:00Z",
  "updatedAt": "2024-03-15T14:30:00Z"
}
```

### Declined RSVP
```json
{
  "id": "rsvp-23456789-2345-6789-2345-678923456789",
  "invitationId": "inv-23456789-2345-6789-2345-678923456789",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "userId": "b2c3d4e5-f6a7-8901-bcde-f2345678901a",
  "status": "DECLINED",
  "guestCount": 0,
  "totalAttendees": 0,
  "stayDates": null,
  "dietaryRestrictions": [],
  "allergens": [],
  "accessibilityNeeds": null,
  "comments": "Unfortunately, we have a prior commitment that weekend. Hope to see everyone next time!",
  "submittedAt": "2024-03-05T18:20:00Z",
  "modifiedAt": null,
  "modificationCount": 0,
  "isLateResponse": false,
  "childrenCount": 0,
  "adultsCount": 0,
  "mealPreferences": {},
  "accommodationNeeded": false,
  "transportationNotes": null,
  "createdAt": "2024-03-05T18:20:00Z",
  "updatedAt": "2024-03-05T18:20:00Z"
}
```

### No Response RSVP (Auto-created)
```json
{
  "id": "rsvp-34567890-3456-7890-3456-789034567890",
  "invitationId": "inv-34567890-3456-7890-3456-789034567890",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "userId": "c3d4e5f6-a7b8-9012-cdef-34567890123b",
  "status": "NO_RESPONSE",
  "guestCount": 0,
  "totalAttendees": 1,
  "stayDates": null,
  "dietaryRestrictions": [],
  "allergens": [],
  "accessibilityNeeds": null,
  "comments": null,
  "submittedAt": "2024-06-29T00:00:00Z",
  "modifiedAt": null,
  "modificationCount": 0,
  "isLateResponse": false,
  "childrenCount": 0,
  "adultsCount": 1,
  "mealPreferences": {},
  "accommodationNeeded": true,
  "transportationNotes": null,
  "createdAt": "2024-06-29T00:00:00Z",
  "updatedAt": "2024-06-29T00:00:00Z"
}
```

### Late Response RSVP
```json
{
  "id": "rsvp-45678901-4567-8901-4567-890145678901",
  "invitationId": "inv-45678901-4567-8901-4567-890145678901",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "userId": "d4e5f6a7-b8c9-0123-def4-567890abcdef",
  "status": "LATE_RESPONSE",
  "guestCount": 1,
  "totalAttendees": 2,
  "stayDates": {
    "startDate": "2024-07-13T09:00:00Z",
    "endDate": "2024-07-14T17:00:00Z"
  },
  "dietaryRestrictions": [
    { "type": "GLUTEN_FREE", "severity": "WARNING" }
  ],
  "allergens": [],
  "accessibilityNeeds": null,
  "comments": "Sorry for the late response! We can make it after all. Arriving Saturday morning.",
  "submittedAt": "2024-07-02T16:45:00Z",
  "modifiedAt": null,
  "modificationCount": 0,
  "isLateResponse": true,
  "_note": "mealPreferences is always empty for LATE_RESPONSE — menu selection is locked at RSVP deadline",
  "childrenCount": 0,
  "adultsCount": 2,
  "mealPreferences": {},
  "accommodationNeeded": true,
  "transportationNotes": "Arriving by train",
  "createdAt": "2024-07-02T16:45:00Z",
  "updatedAt": "2024-07-02T16:45:00Z"
}
```

## Implementation Notes

### Database Schema
> `stayDates`, `dietaryRestrictions`, `allergens`, and `accessibilityNeeds` are value objects at the domain layer; persisted as flattened columns / JSONB below.
> **VO mapping note**: `id`/`*_id` UUID columns map 1:1 to the Identity Value Objects in [Related Value Objects](#related-value-objects) (e.g. `id` → `RsvpId`, `invitation_id` → `InvitationId`, `event_id` → `EventId`, `user_id` → `UserId`). This is a domain-layer typing concern only — the SQL column type stays `UUID`.
```sql
CREATE TABLE rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id UUID NOT NULL UNIQUE REFERENCES invitations(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  guest_count INTEGER NOT NULL DEFAULT 0,
  total_attendees INTEGER NOT NULL DEFAULT 1,
  stay_start_date TIMESTAMP,
  stay_end_date TIMESTAMP,
  dietary_restrictions JSONB NOT NULL DEFAULT '[]',
  allergens JSONB NOT NULL DEFAULT '[]',
  accessibility_needs JSONB,
  comments TEXT,
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  modified_at TIMESTAMP,
  modification_count INTEGER NOT NULL DEFAULT 0,
  is_late_response BOOLEAN NOT NULL DEFAULT FALSE,
  children_count INTEGER DEFAULT 0,
  adults_count INTEGER DEFAULT 1,
  meal_preferences JSONB NOT NULL DEFAULT '{}',
  accommodation_needed BOOLEAN DEFAULT TRUE,
  transportation_notes VARCHAR(500),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_status CHECK (status IN ('PENDING', 'ACCEPTED', 'DECLINED', 'NO_RESPONSE', 'LATE_RESPONSE', 'CONFIRMED')),
  CONSTRAINT valid_guest_count CHECK (guest_count >= 0),
  CONSTRAINT valid_total_attendees CHECK (total_attendees >= 0),
  CONSTRAINT valid_attendee_breakdown CHECK (
    (children_count IS NULL AND adults_count IS NULL) OR 
    (children_count + adults_count = total_attendees)
  ),
  CONSTRAINT valid_stay_dates CHECK (
    (stay_start_date IS NULL OR stay_end_date IS NULL) OR 
    (stay_end_date >= stay_start_date)
  ),
  CONSTRAINT valid_modification_count CHECK (modification_count >= 0)
);

CREATE UNIQUE INDEX idx_rsvps_invitation ON rsvps(invitation_id);
CREATE INDEX idx_rsvps_event ON rsvps(event_id);
CREATE INDEX idx_rsvps_user ON rsvps(user_id);
CREATE INDEX idx_rsvps_status ON rsvps(status);
CREATE INDEX idx_rsvps_confirmed ON rsvps(event_id, status) WHERE status IN ('ACCEPTED', 'LATE_RESPONSE');
CREATE INDEX idx_rsvps_buffer ON rsvps(event_id, status) WHERE status = 'NO_RESPONSE';

-- RSVP modification history
CREATE TABLE rsvp_modifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rsvp_id UUID NOT NULL REFERENCES rsvps(id) ON DELETE CASCADE,
  modified_by UUID NOT NULL REFERENCES users(id),
  modified_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  changes JSONB NOT NULL,
  previous_values JSONB NOT NULL
);

CREATE INDEX idx_rsvp_modifications ON rsvp_modifications(rsvp_id);
```

### Automatic NO_RESPONSE Creation
- Background job at deadline (midnight on rsvpDeadline)
- Query invitations with status SENT or VIEWED (not RESPONDED)
- Create RSVP with status NO_RESPONSE
- Set submittedAt to deadline timestamp
- Update invitation status to EXPIRED
- Send informational notification to user
- After NO_RESPONSE creation, user can still submit a LATE_RESPONSE within event.lateRsvpWindowDays

### RSVP Modification Tracking
- Before update, store old values in rsvp_modifications table
- Increment modification_count
- Update modified_at timestamp
- Track significant changes (status, guest_count, dates)
- Notify organizer of important changes

### Dual Scenario Calculations
```sql
-- Confirmed attendees only
SELECT SUM(total_attendees) 
FROM rsvps 
WHERE event_id = ? AND status IN ('ACCEPTED', 'LATE_RESPONSE');

-- With buffer (including NO_RESPONSE)
SELECT SUM(total_attendees) 
FROM rsvps 
WHERE event_id = ? AND status IN ('ACCEPTED', 'LATE_RESPONSE', 'NO_RESPONSE');
```

### Performance Considerations
- Denormalize totalAttendees for fast aggregation
- Index (event_id, status) for filtered queries
- Cache attendee counts with 5-minute TTL
- Use database views for common calculations
- Implement real-time updates via WebSocket

## Related Entities
- [Invitation](./invitation.md) - Invitation that prompted this RSVP
- [Event](./event.md) - Event being responded to
- [User](./user.md) - User submitting the RSVP
- [Accommodation](./accommodation.md) - Lodging needs
- [Meal](./meal.md) - Meal attendance and preferences

## Related Value Objects
- [DateRange](../value-objects/date-range.md) - `stayDates`
- [DietaryRestriction](../value-objects/dietary-restriction.md) - `dietaryRestrictions`
- [AllergenInfo](../value-objects/allergen-info.md) - `allergens`
- [AccessibilityNeeds](../value-objects/accessibility-needs.md) - `accessibilityNeeds`
- [RsvpId](../value-objects/rsvp-id.md) - `id`
- [InvitationId](../value-objects/invitation-id.md) - `invitationId`
- [EventId](../value-objects/event-id.md) - `eventId`
- [UserId](../value-objects/user-id.md) - `userId`
- [RsvpModificationId](../value-objects/rsvp-modification-id.md) - RSVPModification sub-entity primary key
