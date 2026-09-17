# Guest Entity

## Overview
The Guest entity represents an additional attendee invited by a family member (a "+1" to the cousinade). Guests are not primary invitees — they are added by a family member (the host) who takes responsibility for their attendance and costs. The system supports two invitation modes: **Direct** (guest receives a system invitation by email and submits their own RSVP) and **Proxy** (the host family member submits the RSVP on the guest's behalf, no guest account required). See [HS-6] for the full context and resolution.

## Attributes

| Name | Type | Required | Default | Constraints | Description |
|------|------|----------|---------|-------------|-------------|
| id | [GuestId](../value-objects/guest-id.md) | Yes | Auto-generated | Unique | Primary key |
| eventId | [EventId](../value-objects/event-id.md) | Yes | - | Valid Event ID | Event the guest is invited to |
| invitedByUserId | [UserId](../value-objects/user-id.md) | Yes | - | Valid User ID | Family member who invited this guest (host) |
| hostRsvpId | [RsvpId](../value-objects/rsvp-id.md) | Yes | - | Valid RSVP ID | The host family member's RSVP |
| invitationMode | Enum | Yes | PROXY | DIRECT, PROXY | How the guest was added |
| contactInfo | [ContactInfo](../value-objects/contact-info.md) | No | null | Required (email) when invitationMode = DIRECT; null when PROXY | Guest contact info |
| firstName | String | Yes | - | 1-100 chars | Guest first name |
| lastName | String | Yes | - | 1-100 chars | Guest last name |
| dateOfBirth | Date | No | null | Past date | For age tier calculation |
| status | Enum | Yes | PENDING | Same as RSVPStatus | RSVP status (PENDING, ACCEPTED, DECLINED, NO_RESPONSE, LATE_RESPONSE, CONFIRMED) |
| dietaryRestrictions | [DietaryRestriction](../value-objects/dietary-restriction.md)[] | No | [] | Max 20 items | Guest's own dietary needs |
| allergens | [AllergenInfo](../value-objects/allergen-info.md)[] | No | [] | Max 20 items | Guest's allergens |
| stayDates | [DateRange](../value-objects/date-range.md) | No | null | Inherits from host by default | Guest arrival/departure period |
| datesOverride | Boolean | Yes | false | - | When false, `stayDates` mirrors the host; when true, guest has custom `stayDates` |
| submittedAt | DateTime | No | null | - | When guest RSVP was submitted |
| isLateResponse | Boolean | Yes | false | - | Whether submitted after RSVP deadline |
| mealPreferences | JSON | No | {} | Valid schema | Meal-by-meal attendance (same format as RSVP.mealPreferences) |
| linkedUserId | [UserId](../value-objects/user-id.md) | No | null | Valid User ID | Set when DIRECT mode guest creates/links their account |
| createdAt | DateTime | Yes | Current time | - | Creation timestamp |
| updatedAt | DateTime | Yes | Current time | - | Last update timestamp |

## States/Lifecycle

```
PENDING → ACCEPTED → CONFIRMED
   ↓           ↓
DECLINED   NO_RESPONSE → LATE_RESPONSE
```

### State Definitions
- **PENDING**: Guest added but no RSVP submitted yet, or reset after host status change
- **ACCEPTED**: Guest RSVP confirmed (by guest in DIRECT mode, or by host in PROXY mode)
- **DECLINED**: Guest is not attending (explicit decline, or propagated from host)
- **NO_RESPONSE**: Past RSVP deadline with no response (same deadline as the event's rsvpDeadline)
- **LATE_RESPONSE**: First-time RSVP submitted after the deadline, within the late RSVP window (same rules as family members)
- **CONFIRMED**: Final confirmation closer to the event (optional state)

### State Transitions
- PENDING → ACCEPTED: Guest (DIRECT) or host (PROXY) submits RSVP before deadline
- PENDING → DECLINED: Guest or host declines before deadline
- PENDING → NO_RESPONSE: Automatic at event.rsvpDeadline if no response
- NO_RESPONSE → LATE_RESPONSE: First-time RSVP submitted after deadline, within late RSVP window
- ACCEPTED → CONFIRMED: Final confirmation (1 week before event)
- Any status → DECLINED: Host family member's status propagates DECLINED to guest (GuestStatusPropagatedFromHost)
- Any status → PENDING: Host accepts after a prior decline/change; guest must re-submit (GuestResetToPending)

## Business Rules

### BR-G-001: Guest Count Limit
- The number of guests a family member can invite is controlled by `invitation.maxGuests`
- Attempting to add a guest beyond this limit is rejected

### BR-G-002: RSVP Deadline
- Guest RSVP deadline = `event.rsvpDeadline` — the same deadline as the host family member
- Adding a guest does not start a new countdown from the invitation date
- The late RSVP window applies to guests on the same terms as family members

### BR-G-003: Host Must Be Accepted
- A family member can only invite guests when their own RSVP status is ACCEPTED or LATE_RESPONSE
- Guests cannot be added by family members who are PENDING, DECLINED, or NO_RESPONSE

### BR-G-004: Guest Costs Paid by Host
- The host family member is financially responsible for all their guests' costs
- Guests never pay directly; all costs are attributed to the host's expense share

### BR-G-005: Default Dates
- Guest `stayDates` defaults to the host family member's `stayDates` (datesOverride = false)
- The system displays: "Your guest will be counted with the same arrival/departure schedule as you"
- The host (or guest in DIRECT mode) can override dates by setting datesOverride = true and providing a custom `stayDates`

### BR-G-006: Invitation Mode Exclusivity
- DIRECT mode requires a valid `contactInfo.email`
- PROXY mode must have no `contactInfo` (null)
- A guest can be converted from PROXY to DIRECT by providing `contactInfo.email` (GuestModeConverted event)
- On conversion, existing RSVP data is preserved; the guest takes over management of their own RSVP

### BR-G-007: Direct Mode RSVP Ownership
- In DIRECT mode, once the guest submits their own RSVP (GuestRSVPTakenOver), the host can no longer modify it
- Only the guest (via their linked account) can update the RSVP after takeover

### BR-G-008: Host Can Remove Guest
- The host family member can remove a guest from the event at any time before the event starts (GuestRemovedFromEvent)
- Removal is not possible after the event has begun

## Relationships

### Many-to-One
- **Guest → Event** (eventId): Many guests belong to one event
- **Guest → User** (invitedByUserId): Many guests are hosted by one family member
- **Guest → RSVP** (hostRsvpId): Guest is attached to the host's RSVP record

### Optional Many-to-One
- **Guest → User** (linkedUserId): Set in DIRECT mode when the guest creates or links their account

## Calculated Fields

### fullName
- Concatenation of firstName and lastName
- Calculation: `firstName + ' ' + lastName`

### age
- Calculated from dateOfBirth
- Calculation: `YEAR(CURRENT_DATE) - YEAR(dateOfBirth)`
- Null if dateOfBirth not provided

### isAdult
- Boolean based on age
- Calculation: `age >= 18`
- Used for meal portioning calculations

### effectiveArrivalDate
- Returns `stayDates.startDate` if datesOverride is true, otherwise the host's `stayDates.startDate`
- Calculation: `datesOverride ? stayDates.startDate : hostRsvp.stayDates.startDate`

### effectiveDepartureDate
- Returns `stayDates.endDate` if datesOverride is true, otherwise the host's `stayDates.endDate`
- Calculation: `datesOverride ? stayDates.endDate : hostRsvp.stayDates.endDate`

## Validation Rules

### VR-G-001: Contact Info Validation
- `contactInfo.email` required when invitationMode = DIRECT; `contactInfo` must be null when invitationMode = PROXY
- Email must match RFC 5322 format
- Max length: 254 characters

### VR-G-002: Name Validation
- firstName and lastName are required
- Each: 1-100 characters
- Letters, hyphens, apostrophes, and spaces allowed

### VR-G-003: Date of Birth Validation
- Must be a valid past date
- Maximum age: 120 years (sanity check)

### VR-G-004: Dietary Restrictions / Allergens Validation
- `dietaryRestrictions`: array of [DietaryRestriction](../value-objects/dietary-restriction.md), max 20 items
- `allergens`: array of [AllergenInfo](../value-objects/allergen-info.md), max 20 items

### VR-G-005: Arrival/Departure Date Validation
- Applies only when datesOverride = true
- `stayDates.startDate` must be >= event.startDate
- `stayDates.endDate` must be <= event.endDate
- Enforced by [DateRange](../value-objects/date-range.md) validation (endDate >= startDate)

### VR-G-006: Status Validation
- Must be one of: PENDING, ACCEPTED, DECLINED, NO_RESPONSE, LATE_RESPONSE, CONFIRMED
- Mirrors the RSVPStatus enum

## Domain Events

> These events are defined in full in `event-storming-workshop.md`. The list below is provided for reference.

- **GuestInvitationInitiated** — a family member begins the process of adding a guest
- **GuestAddedViaEmail** — guest added in DIRECT mode (email provided)
- **GuestAddedViaProxy** — guest added in PROXY mode (no email)
- **GuestDirectInvitationSent** — system sends invitation email to the guest (DIRECT mode)
- **GuestRSVPSubmitted** — guest submits their own RSVP (DIRECT mode)
- **GuestProxyRSVPSubmitted** — host submits RSVP on behalf of guest (PROXY mode)
- **GuestStatusPropagatedFromHost** — host declines; guest status set to DECLINED
- **GuestResetToPending** — host accepts after prior decline/change; guest reset to PENDING
- **GuestNotifiedToResubmit** — guest notified to re-submit after being reset (DIRECT mode)
- **GuestModeConverted** — guest converted from PROXY to DIRECT (email added)
- **GuestRSVPTakenOver** — DIRECT mode guest submits RSVP; host loses write access
- **GuestRemovedFromEvent** — host removes guest before event starts

### GuestAddedViaProxy
```json
{
  "eventType": "GuestAddedViaProxy",
  "aggregateId": "d4e5f6a7-b8c9-0123-defa-456789012345",
  "timestamp": "2024-03-10T14:22:00Z",
  "data": {
    "guestId": "d4e5f6a7-b8c9-0123-defa-456789012345",
    "eventId": "evt-uuid-001",
    "invitedByUserId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "hostRsvpId": "rsvp-uuid-001",
    "firstName": "Luc",
    "lastName": "Bernard",
    "invitationMode": "PROXY"
  }
}
```

### GuestRSVPSubmitted
```json
{
  "eventType": "GuestRSVPSubmitted",
  "aggregateId": "d4e5f6a7-b8c9-0123-defa-456789012345",
  "timestamp": "2024-03-15T09:45:00Z",
  "data": {
    "guestId": "d4e5f6a7-b8c9-0123-defa-456789012345",
    "eventId": "evt-uuid-001",
    "linkedUserId": "e5f6a7b8-c9d0-1234-efab-567890123456",
    "status": "ACCEPTED",
    "stayDates": {
      "startDate": "2024-07-20T15:00:00Z",
      "endDate": "2024-07-22T11:00:00Z"
    },
    "datesOverride": true,
    "dietaryRestrictions": [
      { "type": "VEGAN", "severity": "INFO" }
    ],
    "allergens": [],
    "mealPreferences": {
      "dinner-2024-07-20": true,
      "lunch-2024-07-21": true,
      "dinner-2024-07-21": false,
      "lunch-2024-07-22": false
    },
    "submittedAt": "2024-03-15T09:45:00Z",
    "isLateResponse": false
  }
}
```

### GuestModeConverted
```json
{
  "eventType": "GuestModeConverted",
  "aggregateId": "f6a7b8c9-d0e1-2345-fabc-678901234567",
  "timestamp": "2024-03-12T11:10:00Z",
  "data": {
    "guestId": "f6a7b8c9-d0e1-2345-fabc-678901234567",
    "eventId": "evt-uuid-001",
    "invitedByUserId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "previousMode": "PROXY",
    "newMode": "DIRECT",
    "contactInfo": {
      "email": "claire.moreau@example.com",
      "preferredMethod": "EMAIL"
    },
    "existingRsvpDataPreserved": true
  }
}
```

## JSON Examples

### PROXY Guest (Host-Managed RSVP)
```json
{
  "id": "d4e5f6a7-b8c9-0123-defa-456789012345",
  "eventId": "evt-uuid-001",
  "invitedByUserId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "hostRsvpId": "rsvp-uuid-001",
  "invitationMode": "PROXY",
  "contactInfo": null,
  "firstName": "Luc",
  "lastName": "Bernard",
  "dateOfBirth": "1990-04-12",
  "status": "ACCEPTED",
  "dietaryRestrictions": [],
  "allergens": [
    { "type": "PEANUTS", "severity": "WARNING" }
  ],
  "stayDates": null,
  "datesOverride": false,
  "submittedAt": "2024-03-10T15:00:00Z",
  "isLateResponse": false,
  "mealPreferences": {
    "dinner-2024-07-20": true,
    "lunch-2024-07-21": true,
    "dinner-2024-07-21": true,
    "lunch-2024-07-22": true
  },
  "linkedUserId": null,
  "createdAt": "2024-03-10T14:22:00Z",
  "updatedAt": "2024-03-10T15:00:00Z"
}
```

### DIRECT Guest (Self-Managed RSVP)
```json
{
  "id": "e5f6a7b8-c9d0-1234-efab-567890123456",
  "eventId": "evt-uuid-001",
  "invitedByUserId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "hostRsvpId": "rsvp-uuid-001",
  "invitationMode": "DIRECT",
  "contactInfo": {
    "email": "claire.moreau@example.com",
    "preferredMethod": "EMAIL"
  },
  "firstName": "Claire",
  "lastName": "Moreau",
  "dateOfBirth": "1988-11-30",
  "status": "ACCEPTED",
  "dietaryRestrictions": [
    { "type": "GLUTEN_FREE", "severity": "WARNING" }
  ],
  "allergens": [],
  "stayDates": {
    "startDate": "2024-07-20T18:00:00Z",
    "endDate": "2024-07-22T10:00:00Z"
  },
  "datesOverride": true,
  "submittedAt": "2024-03-15T09:45:00Z",
  "isLateResponse": false,
  "mealPreferences": {
    "dinner-2024-07-20": true,
    "lunch-2024-07-21": true,
    "dinner-2024-07-21": true,
    "lunch-2024-07-22": false
  },
  "linkedUserId": "f6a7b8c9-d0e1-2345-fabc-678901234567",
  "createdAt": "2024-03-08T10:00:00Z",
  "updatedAt": "2024-03-15T09:45:00Z"
}
```

## Implementation Notes

### Database Schema
> `contactInfo`, `stayDates`, `dietaryRestrictions`, and `allergens` are value objects at the domain layer; persisted as normalized columns (`contactInfo` owned type) or JSONB (collections and `stayDates`).
> **VO mapping note**: `id`/`*_id` UUID columns map 1:1 to the Identity Value Objects in [Related Value Objects](#related-value-objects) (e.g. `id` → `GuestId`, `event_id` → `EventId`, `invited_by_user_id`/`linked_user_id` → `UserId`, `host_rsvp_id` → `RsvpId`). This is a domain-layer typing concern only — the SQL column type stays `UUID`.
```sql
CREATE TABLE guests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  invited_by_user_id UUID NOT NULL REFERENCES users(id),
  host_rsvp_id UUID NOT NULL REFERENCES rsvps(id) ON DELETE CASCADE,
  invitation_mode VARCHAR(10) NOT NULL DEFAULT 'PROXY',
  email VARCHAR(254),
  preferred_contact_method VARCHAR(10),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  date_of_birth DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  dietary_restrictions JSONB NOT NULL DEFAULT '[]',
  allergens JSONB NOT NULL DEFAULT '[]',
  stay_start_date TIMESTAMP,
  stay_end_date TIMESTAMP,
  dates_override BOOLEAN NOT NULL DEFAULT FALSE,
  submitted_at TIMESTAMP,
  is_late_response BOOLEAN NOT NULL DEFAULT FALSE,
  meal_preferences JSONB NOT NULL DEFAULT '{}',
  linked_user_id UUID REFERENCES users(id),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_invitation_mode CHECK (invitation_mode IN ('DIRECT', 'PROXY')),
  CONSTRAINT valid_status CHECK (status IN ('PENDING', 'ACCEPTED', 'DECLINED', 'NO_RESPONSE', 'LATE_RESPONSE', 'CONFIRMED')),
  CONSTRAINT direct_mode_requires_email CHECK (invitation_mode != 'DIRECT' OR email IS NOT NULL),
  CONSTRAINT valid_stay_dates CHECK (stay_start_date IS NULL OR stay_end_date IS NULL OR stay_end_date >= stay_start_date)
);

CREATE INDEX idx_guests_event ON guests(event_id);
CREATE INDEX idx_guests_host ON guests(invited_by_user_id);
CREATE INDEX idx_guests_host_rsvp ON guests(host_rsvp_id);
CREATE INDEX idx_guests_linked_user ON guests(linked_user_id) WHERE linked_user_id IS NOT NULL;
```

### Key Design Decisions
- **No separate guest_rsvps table**: Guest RSVP data is stored directly on the `guests` row to avoid unnecessary joins and keep the model simple. Guests are a subordinate aggregate of the host's RSVP.
- **datesOverride flag**: Avoids storing null vs. explicit-null ambiguity for `stayDates`. When false, effective dates are always derived from the host's RSVP at query time.
- **invitationMode immutability after DIRECT takeover**: Once GuestRSVPTakenOver fires, invitationMode is locked and hostRsvp write access is revoked for this guest record.

### Performance Considerations
- Index on `host_rsvp_id` allows fast lookup of all guests for a given family member's RSVP
- Partial index on `linked_user_id` avoids indexing the majority of rows (PROXY guests) where the value is null
- `meal_preferences` stored as JSONB for flexible querying without schema changes

## Related Entities
- [Event](./event.md) - The event guests are attending
- [User](./user.md) - The host family member (invitedByUserId) and optional linked guest account (linkedUserId)
- [RSVP](./rsvp.md) - The host family member's RSVP (hostRsvpId); shares RSVPStatus enum
- [Invitation](./invitation.md) - Controls maxGuests limit (BR-G-001)

## Related Value Objects
- [ContactInfo](../value-objects/contact-info.md) - `contactInfo`
- [DateRange](../value-objects/date-range.md) - `stayDates`
- [DietaryRestriction](../value-objects/dietary-restriction.md) - `dietaryRestrictions`
- [AllergenInfo](../value-objects/allergen-info.md) - `allergens`
- [GuestId](../value-objects/guest-id.md) - `id`
- [EventId](../value-objects/event-id.md) - `eventId`
- [UserId](../value-objects/user-id.md) - `invitedByUserId`, `linkedUserId`
- [RsvpId](../value-objects/rsvp-id.md) - `hostRsvpId`
