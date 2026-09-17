# Accommodation Entity

## Overview
The Accommodation entity represents a sleeping arrangement (bed, room, or spot) within a house available for event attendees. It manages the housing logistics for multi-day events, tracking availability, bookings, and occupancy across different nights.

## Attributes

| Name | Type | Required | Default | Constraints | Description |
|------|------|----------|---------|-------------|-------------|
| id | [AccommodationId](../value-objects/accommodation-id.md) | Yes | Auto-generated | Unique identifier | Primary key |
| eventId | [EventId](../value-objects/event-id.md) | Yes | - | Valid Event ID | Associated event |
| houseId | [HouseId](../value-objects/house-id.md) | Yes | - | Valid House ID | Parent house |
| roomName | String | Yes | - | 1-100 chars | Room identifier |
| bedType | Enum | Yes | - | See options | Type of sleeping spot |
| capacity | Integer | Yes | 1 | 1-4 | Max people in this spot |
| description | String | No | null | Max 500 chars | Additional details |
| amenities | String[] | No | [] | Max 20 items | Room features |
| floor | Integer | No | null | >= 0 | Floor level (0=ground) |
| hasPrivateBathroom | Boolean | Yes | false | - | Ensuite bathroom |
| isAccessible | Boolean | Yes | false | - | Wheelchair accessible |
| imageUrls | String[] | No | [] | Max 10 URLs | Room/bed photos |
| bookingMode | Enum | Yes | OPEN | See options | Assignment method |
| assignedToUserId | [UserId](../value-objects/user-id.md) | No | null | Valid User ID | Pre-assigned user (organizer mode) |
| assignmentPriority | Integer | No | null | 1-10 | Priority level (1=highest) |
| isAvailable | Boolean | Yes | true | - | Currently bookable |
| notes | String | No | null | Max 1000 chars | Special instructions |
| createdAt | DateTime | Yes | Current time | - | Creation timestamp |
| updatedAt | DateTime | Yes | Current time | - | Last modification timestamp |

### Bed Type Options
- SINGLE_BED: Standard single bed (1 person)
- DOUBLE_BED: Double/full bed (2 people)
- QUEEN_BED: Queen bed (2 people)
- KING_BED: King bed (2 people)
- BUNK_BED: Bunk bed (2 people)
- SOFA_BED: Pull-out sofa (1-2 people)
- AIR_MATTRESS: Inflatable mattress (1-2 people)
- CRIB: Baby crib (1 infant)
- FLOOR_MATTRESS: Floor sleeping pad (1 person)

### Booking Mode Options
- OPEN: Self-service booking (first-come, first-served)
- ASSIGNED: Pre-assigned by organizer (locked)
- HYBRID: Can be reassigned with approval

## States/Lifecycle

```
AVAILABLE → PARTIALLY_BOOKED → FULLY_BOOKED
    ↓              ↓
RESERVED    BLOCKED (maintenance/unavailable)
```

### State Definitions
- **AVAILABLE**: No bookings, open for reservations
- **PARTIALLY_BOOKED**: Some nights booked, some available
- **FULLY_BOOKED**: All nights of event booked
- **RESERVED**: Held by organizer for specific person
- **BLOCKED**: Temporarily unavailable

### State Transitions
- AVAILABLE → PARTIALLY_BOOKED: First booking made
- PARTIALLY_BOOKED → FULLY_BOOKED: All nights booked
- FULLY_BOOKED → PARTIALLY_BOOKED: Booking cancelled
- AVAILABLE → RESERVED: Organizer assigns to specific user
- RESERVED → AVAILABLE: Assignment released
- Any → BLOCKED: Marked unavailable by organizer

## Business Rules

### BR-A-001: House Hierarchy
- Accommodations belong to a House
- House represents a physical location (Father's house, Uncle's house, etc.)
- House has multiple rooms/accommodations
- House entity manages overall capacity and metadata

### BR-A-002: Capacity Management
- capacity defines max occupancy per spot
- Single beds: typically capacity = 1
- Double/Queen/King: typically capacity = 2
- Can be adjusted for special cases (kids sharing)
- **Hard capacity limit**: the system enforces maximum beds per house/room — overbooking is never allowed under any circumstance; no overbooking mode exists

### BR-A-003: Night-by-Night Booking
- Bookings are per night, not per event
- Event spans multiple nights (Friday, Saturday, etc.)
- User can book different beds on different nights
- Enables flexible arrival/departure scheduling

### BR-A-004: Booking Mode Rules
- **OPEN**: Self-service — family members and their guests can browse and select available spots themselves
- **ASSIGNED**: Pre-assigned by organizer — only the assignedToUserId can use this bed; family members cannot self-select
- **HYBRID**: Either the organizer assigns or the family member/guest self-selects — both can act on the accommodation
- Organizer can change mode anytime
- Regardless of mode, the hard capacity limit (BR-A-002) is always enforced

### BR-A-005: Priority Booking
- assignmentPriority used when conflicts arise
- Priority 1 (highest) through 10 (lowest)
- Elderly family members, families with infants get higher priority
- Ground floor + accessible beds get priority for those with needs

### BR-A-006: Availability Tracking
- isAvailable flag for quick filtering
- Calculated based on bookings vs. event nights
- Real-time updates as bookings change
- Separate calculation for confirmed vs. buffer scenarios

### BR-A-007: Buffer Planning
- System calculates occupancy in two scenarios:
  - Confirmed bookings only (ACCEPTED + LATE_RESPONSE)
  - With buffer (Confirmed + NO_RESPONSE estimated needs)
- Helps organizer plan for "might show up" guests

### BR-A-008: Past Assignment Reference (Multi-Event)
- When the organizer is assigning beds for a new event, the system shows a reference hint per family member: "Last event: [House Name], [Room Name]"
- This is informational only — no bed is auto-booked based on past assignments
- Past assignment hints help the organizer recreate familiar arrangements without forcing them

### BR-A-009: Host and Organizer Notification on Booking/Cancellation
- When any bed booking is created (BedReserved), both the house host (`houses.host_user_id`) and the event organizer (`events.organizer_id`) are notified
- When any bed booking is cancelled (BookingCancelled), both the house host and the organizer are notified
- Applies to all booking modes (OPEN, ASSIGNED, HYBRID) — including organizer-assigned bookings
- Notification channels: in-app notification AND email (both always sent)
- Notification content (identical for host and organizer): guest name, bed details (room name + bed type), house name, list of nights booked/cancelled

## Relationships

### Many-to-One
- **Accommodation → Event**: Many accommodations for one event
- **Accommodation → House**: Many accommodations in one house
- **Accommodation → User** (assigned): Optional pre-assignment

### One-to-Many
- **Accommodation → Bookings**: One accommodation has many nightly bookings

### Through Relationships
- **Accommodation ↔ Users** (guests): Through Booking join table
- **Accommodation ↔ Nights**: Through Booking with night specification

## Calculated Fields

### occupancyRate
- Percentage of nights booked vs. total event nights
- Calculation: `(bookedNights / totalEventNights) * 100`
- Example: 2 of 3 nights booked = 66.7%

### isFullyBooked
- Boolean: All nights of event are booked
- Calculation: `COUNT(DISTINCT booked_nights) = totalEventNights AND SUM(guests) = capacity for all nights`

### currentOccupants
- List of users currently booked
- Query: `SELECT DISTINCT userId FROM bookings WHERE accommodationId = ?`

### occupantCount
- Total unique users who booked this accommodation
- Calculation: `COUNT(DISTINCT userId) FROM bookings`

### availableNights
- Array of nights still available for booking
- Calculation: Event nights minus fully booked nights

### nextAvailableNight
- First night with availability
- Useful for suggesting alternatives

## Validation Rules

### VR-A-001: Room Name Validation
- Required field
- Length: 1-100 characters
- Should be descriptive (e.g., "Master Bedroom", "Kids Room #1")
- Unique within house (soft constraint, not enforced)

### VR-A-002: Bed Type Validation
- Required field
- Must be valid enum value
- Affects capacity defaults and filtering

### VR-A-003: Capacity Validation
- Required field
- Must be 1-4 (reasonable physical limit)
- Should align with bed type:
  - SINGLE_BED: typically 1
  - DOUBLE/QUEEN/KING: typically 2
  - BUNK_BED: typically 2
  - SOFA_BED: 1-2

### VR-A-004: Floor Validation
- Optional but recommended
- If provided: >= 0 (0 = ground floor)
- Used for accessibility matching

### VR-A-005: Image URL Validation
- Array of valid HTTP(S) URLs
- Max 10 images per accommodation
- Recommended: 800x600px, max 2MB each

### VR-A-006: Assignment Validation
- If bookingMode = ASSIGNED, assignedToUserId must be set
- If assignedToUserId set, user must have valid RSVP
- Priority range: 1-10 (if set)

### VR-A-007: Notes Validation
- Max length: 1000 characters
- Plain text, sanitize for XSS
- Can include arrival instructions, key location, etc.

## Domain Events

### AccommodationCreated
```json
{
  "eventType": "AccommodationCreated",
  "aggregateId": "uuid",
  "timestamp": "2024-02-20T10:00:00Z",
  "data": {
    "accommodationId": "uuid",
    "eventId": "uuid",
    "houseId": "uuid",
    "roomName": "Master Bedroom",
    "bedType": "QUEEN_BED",
    "capacity": 2,
    "bookingMode": "OPEN"
  }
}
```

### AccommodationBooked
```json
{
  "eventType": "AccommodationBooked",
  "aggregateId": "uuid",
  "timestamp": "2024-02-22T14:30:00Z",
  "data": {
    "bookingId": "uuid",
    "accommodationId": "uuid",
    "userId": "uuid",
    "nightStay": { "nights": ["2024-07-12", "2024-07-13"] },
    "guestCount": 2,
    "remainingCapacity": 0
  }
}
```

### AccommodationFullyBooked
```json
{
  "eventType": "AccommodationFullyBooked",
  "aggregateId": "uuid",
  "timestamp": "2024-02-22T14:35:00Z",
  "data": {
    "accommodationId": "uuid",
    "houseId": "uuid",
    "roomName": "Master Bedroom",
    "totalNights": 3,
    "occupants": ["user-uuid-1", "user-uuid-2"]
  }
}
```

### BookingCancelled
```json
{
  "eventType": "BookingCancelled",
  "aggregateId": "uuid",
  "timestamp": "2024-03-15T09:00:00Z",
  "data": {
    "bookingId": "uuid",
    "accommodationId": "uuid",
    "userId": "uuid",
    "nightStay": { "nights": ["2024-07-12"] },
    "reason": "Changed arrival date",
    "accommodationNowAvailable": true
  }
}
```

### AccommodationCapacityEnforced
```json
{
  "eventType": "AccommodationCapacityEnforced",
  "aggregateId": "uuid",
  "timestamp": "2024-03-01T10:30:00Z",
  "data": {
    "accommodationId": "uuid",
    "requestedBy": "user-uuid",
    "rejectionReason": "capacity_full",
    "currentOccupancy": 2,
    "maxCapacity": 2
  }
}
```

### AccommodationAssigned
```json
{
  "eventType": "AccommodationAssigned",
  "aggregateId": "uuid",
  "timestamp": "2024-02-20T11:00:00Z",
  "data": {
    "accommodationId": "uuid",
    "assignedToUserId": "uuid",
    "assignedBy": "organizer-uuid",
    "priority": 1,
    "reason": "Accessibility needs"
  }
}
```

### HostNotifiedOfBooking
```json
{
  "eventType": "HostNotifiedOfBooking",
  "aggregateId": "uuid",
  "timestamp": "2024-02-22T14:31:00Z",
  "data": {
    "bookingId": "uuid",
    "accommodationId": "uuid",
    "houseId": "uuid",
    "houseName": "Uncle Pierre's House",
    "roomName": "Master Bedroom",
    "bedType": "QUEEN_BED",
    "guestUserId": "uuid",
    "guestName": "Marie Dupont",
    "nights": ["2024-07-12", "2024-07-13"],
    "notifiedUserIds": ["host-uuid", "organizer-uuid"],
    "channels": ["IN_APP", "EMAIL"]
  }
}
```

### HostNotifiedOfCancellation
```json
{
  "eventType": "HostNotifiedOfCancellation",
  "aggregateId": "uuid",
  "timestamp": "2024-03-15T09:01:00Z",
  "data": {
    "bookingId": "uuid",
    "accommodationId": "uuid",
    "houseId": "uuid",
    "houseName": "Uncle Pierre's House",
    "roomName": "Master Bedroom",
    "bedType": "QUEEN_BED",
    "guestUserId": "uuid",
    "guestName": "Marie Dupont",
    "cancelledNights": ["2024-07-12"],
    "notifiedUserIds": ["host-uuid", "organizer-uuid"],
    "channels": ["IN_APP", "EMAIL"]
  }
}
```

## JSON Examples

### Standard Room (Open Booking)
```json
{
  "id": "acc-12345678-1234-5678-1234-567812345678",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "houseId": "house-11111111-1111-1111-1111-111111111111",
  "roomName": "Master Bedroom",
  "bedType": "QUEEN_BED",
  "capacity": 2,
  "description": "Spacious master bedroom with ensuite bathroom and lake view",
  "amenities": ["ensuite_bathroom", "air_conditioning", "lake_view", "closet"],
  "floor": 1,
  "hasPrivateBathroom": true,
  "isAccessible": false,
  "imageUrls": [
    "https://example.com/houses/house1/master-bedroom-1.jpg",
    "https://example.com/houses/house1/master-bedroom-2.jpg"
  ],
  "bookingMode": "OPEN",
  "assignedToUserId": null,
  "assignmentPriority": null,
  "isAvailable": true,
  "notes": "Fresh linens provided. Extra blankets in closet.",
  "createdAt": "2024-02-20T10:00:00Z",
  "updatedAt": "2024-02-20T10:00:00Z"
}
```

### Assigned Room (Priority Guest)
```json
{
  "id": "acc-23456789-2345-6789-2345-678923456789",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "houseId": "house-11111111-1111-1111-1111-111111111111",
  "roomName": "Ground Floor Guest Room",
  "bedType": "DOUBLE_BED",
  "capacity": 2,
  "description": "Accessible ground floor room with wide doorways",
  "amenities": ["accessible", "private_bathroom", "ground_floor"],
  "floor": 0,
  "hasPrivateBathroom": true,
  "isAccessible": true,
  "imageUrls": [
    "https://example.com/houses/house1/accessible-room.jpg"
  ],
  "bookingMode": "ASSIGNED",
  "assignedToUserId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "assignmentPriority": 1,
  "isAvailable": false,
  "notes": "Reserved for Marie Dupont (wheelchair access required). Keys with host.",
  "createdAt": "2024-02-20T10:05:00Z",
  "updatedAt": "2024-02-20T11:00:00Z"
}
```

### Budget Option (Air Mattress)
```json
{
  "id": "acc-34567890-3456-7890-3456-789034567890",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "houseId": "house-22222222-2222-2222-2222-222222222222",
  "roomName": "Den / Air Mattress",
  "bedType": "AIR_MATTRESS",
  "capacity": 2,
  "description": "Cozy den with air mattress, suitable for couples or close friends",
  "amenities": ["shared_bathroom", "quiet", "wifi"],
  "floor": 0,
  "hasPrivateBathroom": false,
  "isAccessible": true,
  "imageUrls": [],
  "bookingMode": "OPEN",
  "assignedToUserId": null,
  "assignmentPriority": 5,
  "isAvailable": true,
  "notes": "Air mattress setup instructions in closet. Shared bathroom down the hall.",
  "createdAt": "2024-02-20T10:10:00Z",
  "updatedAt": "2024-02-20T10:10:00Z"
}
```

### Kids Room (Bunk Beds)
```json
{
  "id": "acc-45678901-4567-8901-4567-890145678901",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "houseId": "house-11111111-1111-1111-1111-111111111111",
  "roomName": "Kids Room - Bunk Bed #1",
  "bedType": "BUNK_BED",
  "capacity": 2,
  "description": "Fun bunk bed setup for children",
  "amenities": ["shared_bathroom", "toys", "nightlight"],
  "floor": 1,
  "hasPrivateBathroom": false,
  "isAccessible": false,
  "imageUrls": [
    "https://example.com/houses/house1/kids-room.jpg"
  ],
  "bookingMode": "HYBRID",
  "assignedToUserId": null,
  "assignmentPriority": 3,
  "isAvailable": true,
  "notes": "Best for children under 12. Safety rails on top bunk.",
  "createdAt": "2024-02-20T10:15:00Z",
  "updatedAt": "2024-02-20T10:15:00Z"
}
```

## Implementation Notes

### Database Schema

> **VO mapping note**: `id`/`*_id` UUID columns below map 1:1 to the Identity Value Objects documented in [Related Value Objects](#related-value-objects) (e.g. `id` → `AccommodationId`, `event_id` → `EventId`). This is a domain-layer typing concern only — the SQL column type stays `UUID`.
```sql
-- Houses (top-level container)
CREATE TABLE houses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  address TEXT,
  host_user_id UUID REFERENCES users(id),
  description TEXT,
  total_capacity INTEGER NOT NULL,
  image_urls TEXT[],
  contact_info JSONB,
  arrival_instructions TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Accommodations (individual sleeping spots)
CREATE TABLE accommodations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  house_id UUID NOT NULL REFERENCES houses(id) ON DELETE CASCADE,
  room_name VARCHAR(100) NOT NULL,
  bed_type VARCHAR(30) NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity BETWEEN 1 AND 4),
  description VARCHAR(500),
  amenities TEXT[],
  floor INTEGER CHECK (floor >= 0),
  has_private_bathroom BOOLEAN NOT NULL DEFAULT FALSE,
  is_accessible BOOLEAN NOT NULL DEFAULT FALSE,
  image_urls TEXT[],
  booking_mode VARCHAR(20) NOT NULL DEFAULT 'OPEN',
  assigned_to_user_id UUID REFERENCES users(id),
  assignment_priority INTEGER CHECK (assignment_priority BETWEEN 1 AND 10),
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_bed_type CHECK (bed_type IN (
    'SINGLE_BED', 'DOUBLE_BED', 'QUEEN_BED', 'KING_BED', 'BUNK_BED',
    'SOFA_BED', 'AIR_MATTRESS', 'CRIB', 'FLOOR_MATTRESS'
  )),
  CONSTRAINT valid_booking_mode CHECK (booking_mode IN ('OPEN', 'ASSIGNED', 'HYBRID')),
  CONSTRAINT assigned_mode_requires_user CHECK (
    booking_mode != 'ASSIGNED' OR assigned_to_user_id IS NOT NULL
  )
);

-- Nightly bookings
-- Domain-level bookings are conceptually a NightStay value object (see ../value-objects/night-stay.md),
-- but persisted as one row per night for correct relational querying/availability checks (not primitive obsession).
CREATE TABLE accommodation_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  accommodation_id UUID NOT NULL REFERENCES accommodations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  rsvp_id UUID NOT NULL REFERENCES rsvps(id) ON DELETE CASCADE,
  night_date DATE NOT NULL,
  guest_count INTEGER NOT NULL DEFAULT 1,
  status VARCHAR(20) NOT NULL DEFAULT 'CONFIRMED',
  booked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  cancelled_at TIMESTAMP,
  notes TEXT,
  CONSTRAINT valid_guest_count CHECK (guest_count >= 1),
  CONSTRAINT valid_status CHECK (status IN ('CONFIRMED', 'CANCELLED', 'TENTATIVE')),
  UNIQUE (accommodation_id, night_date, user_id)
);

CREATE INDEX idx_accommodations_event ON accommodations(event_id);
CREATE INDEX idx_accommodations_house ON accommodations(house_id);
CREATE INDEX idx_accommodations_available ON accommodations(event_id, is_available) WHERE is_available = TRUE;
CREATE INDEX idx_accommodations_assigned ON accommodations(assigned_to_user_id) WHERE assigned_to_user_id IS NOT NULL;
CREATE INDEX idx_bookings_accommodation ON accommodation_bookings(accommodation_id);
CREATE INDEX idx_bookings_user ON accommodation_bookings(user_id);
CREATE INDEX idx_bookings_night ON accommodation_bookings(accommodation_id, night_date);
```

### Availability Calculation
```sql
-- Check if accommodation is fully booked for all nights
SELECT a.id, a.room_name,
  COUNT(DISTINCT ab.night_date) as booked_nights,
  (SELECT COUNT(*) FROM generate_series(
    e.start_date::date, 
    e.end_date::date - INTERVAL '1 day', 
    '1 day'
  )) as total_nights
FROM accommodations a
JOIN events e ON a.event_id = e.id
LEFT JOIN accommodation_bookings ab ON a.id = ab.accommodation_id 
  AND ab.status = 'CONFIRMED'
WHERE a.event_id = ?
GROUP BY a.id, e.start_date, e.end_date;
```

### Occupancy by Night
```sql
-- Get occupancy for each night
SELECT 
  ab.night_date,
  a.id as accommodation_id,
  a.capacity,
  SUM(ab.guest_count) as current_occupancy,
  a.capacity - SUM(ab.guest_count) as remaining_capacity
FROM accommodations a
LEFT JOIN accommodation_bookings ab ON a.id = ab.accommodation_id 
  AND ab.status = 'CONFIRMED'
WHERE a.event_id = ?
GROUP BY ab.night_date, a.id, a.capacity
ORDER BY ab.night_date, a.id;
```

### Smart Matching Algorithm
- Match users with accessibility needs to accessible rooms
- Prioritize ground floor for elderly guests
- Group families with children in same house
- Balance occupancy across houses
- Consider dietary restrictions for kitchen access
- Respect user preferences and requests

### Booking Workflow
1. User views available accommodations
2. Filters by: house, bed type, accessibility, night(s)
3. Selects desired accommodation and nights
4. System validates: capacity, availability, conflicts
5. Creates booking record(s) (one per night)
6. Updates availability status
7. Sends confirmation notification to booker; notifies house host and organizer (in-app + email, full details per BR-A-009)
8. Allows modifications/cancellations anytime

### Buffer Scenario Planning
```sql
-- Confirmed bookings
SELECT COUNT(*) as beds_needed_confirmed
FROM accommodation_bookings
WHERE status = 'CONFIRMED'
  AND rsvp_id IN (
    SELECT id FROM rsvps 
    WHERE status IN ('ACCEPTED', 'LATE_RESPONSE')
  );

-- With buffer (including NO_RESPONSE)
SELECT COUNT(*) as beds_needed_with_buffer
FROM accommodation_bookings
WHERE status = 'CONFIRMED'
  AND rsvp_id IN (
    SELECT id FROM rsvps 
    WHERE status IN ('ACCEPTED', 'LATE_RESPONSE', 'NO_RESPONSE')
  );
```

### Performance Considerations
- Denormalize occupancy counts for fast queries
- Cache house/accommodation lists (TTL: 15 minutes)
- Use materialized views for complex availability queries
- Index (event_id, is_available) for filtering
- Implement optimistic locking for concurrent bookings

## Related Entities
- [Event](./event.md) - Event these accommodations belong to
- [User](./user.md) - Guests booking accommodations
- [RSVP](./rsvp.md) - RSVP linked to booking

## Related Value Objects
- [NightStay](../value-objects/night-stay.md) - Used in `AccommodationBooked` and `BookingCancelled` domain event payloads (persisted as one row per night in `accommodation_bookings`)
- [AccommodationId](../value-objects/accommodation-id.md) - `id`
- [EventId](../value-objects/event-id.md) - `eventId`
- [HouseId](../value-objects/house-id.md) - `houseId` (see gap note in `HouseId` doc — no dedicated House entity file yet)
- [UserId](../value-objects/user-id.md) - `assignedToUserId`
- [BookingId](../value-objects/booking-id.md) - Booking sub-entity primary key
