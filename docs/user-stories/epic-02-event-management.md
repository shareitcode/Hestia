# Epic 2: Event Management

**Epic Owner**: Organizer  
**Status**: 🔴 Not Started  
**Priority**: HIGH (Foundation Feature)

## Epic Description
Full lifecycle management of cousinade events — from initial creation and configuration through publication, updates, and historical review. Covers the core event entity, age-tier cost configuration, lifecycle transitions, and multi-event history for trend analysis.

## Epic Goals
- Allow organizers to create and fully configure cousinade events before invitations go out
- Enforce clear lifecycle rules (DRAFT → PUBLISHED → ACTIVE → COMPLETED / CANCELLED)
- Keep age-tier thresholds and late RSVP windows configurable per event
- Prevent breaking changes (title, dates) once invitations are in flight
- Provide read-only history of past events with attendance and cost trends

---

## User Stories

### Story E2-01: Create Event
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 5

**As an** organizer  
**I want to** create a new cousinade event with all essential details  
**So that** I have a foundation to configure, invite guests, and plan around

#### Acceptance Criteria
1. **Given** I am logged in as an organizer  
   **When** I submit an event creation form with title, description, start date, end date, location, RSVP deadline, and lateRsvpWindowDays  
   **Then** a new event is created with status DRAFT and all provided values are saved

   The RSVP deadline is selected as a date, without a time; responses remain on time through the end of that date in the event's local time zone. The system may store a timestamp internally.

2. **Given** I am creating an event  
   **When** I set an RSVP deadline that is on or after the event start date  
   **Then** the system rejects the form with a clear validation error

3. **Given** I am creating an event  
   **When** I set lateRsvpWindowDays to a value greater than the number of days between the RSVP deadline and the event start date  
   **Then** the system rejects the input with an explanation of the constraint

4. **Given** I submit a valid event creation form  
   **When** the event is saved  
   **Then** the event status is DRAFT and it is not visible to guests

#### Happy Path
1. Organizer navigates to "Create Event"
2. Organizer fills in:
   - Title: "Summer Cousinade 2026"
   - Description: optional free text
   - Start date: July 10, 2026
   - End date: July 12, 2026
   - Location: "Lac de Sainte-Croix, France"
   - RSVP deadline: June 20, 2026
   - lateRsvpWindowDays: 7 (meaning NO_RESPONSE guests can still submit through July 3, seven calendar days before the July 10 start date)
3. Organizer submits the form
4. System creates the event in DRAFT status
5. Organizer is redirected to the event detail page
6. Event is only visible to the organizer

#### Edge Cases
- **Scenario**: RSVP deadline is the same day as event start  
  **Expected**: Rejected — deadline must be strictly before start date

- **Scenario**: lateRsvpWindowDays exceeds the gap between RSVP deadline and start date  
  **Expected**: Rejected — the cutoff date (event start date minus lateRsvpWindowDays) cannot precede the RSVP deadline

- **Scenario**: End date is before start date  
  **Expected**: Rejected with clear date order error

- **Scenario**: Title contains only whitespace  
  **Expected**: Rejected — title must contain meaningful content

- **Scenario**: Description exceeds 2000 characters  
  **Expected**: Rejected with character count feedback

- **Scenario**: Start date is in the past  
  **Expected**: Warning shown; system allows saving as DRAFT (historical entry) but flags it

#### Dependencies
- E1-01: User authentication (organizer must be logged in)

---

### Story E2-02: Configure Age Tier Settings
**Status**: 🔴 Not Started  
**Priority**: Medium  
**Story Points**: 3

**As an** organizer  
**I want to** configure age tier thresholds and cost rates for my event  
**So that** meal planning quantities and cost splitting accurately reflect the age mix of attendees

#### Acceptance Criteria
1. **Given** I am editing an event in DRAFT or PUBLISHED status  
   **When** I open the age tier settings  
   **Then** I see the current values pre-filled (defaults from ApplicationSettings if not yet customised)

2. **Given** I set a FREE tier max age and a CHILD tier max age  
   **When** I save  
   **Then** the FREE tier max age must be strictly less than the CHILD tier max age; otherwise the form is rejected

3. **Given** I save valid age tier settings  
   **When** attendee RSVPs are processed  
   **Then** each attendee's age (captured at RSVP time) is classified against these thresholds for both meal quantity planning and cost splitting

4. **Given** I do not change the age tier settings  
   **When** the event is used for planning  
   **Then** the system uses the application-wide defaults: FREE < 6 years, CHILD 6–11 years at 50% adult rate, ADULT 12+ years at 100%

#### Happy Path
1. Organizer opens event settings → "Age Tier Configuration"
2. Organizer sees pre-filled defaults:
   - FREE tier: 0–5 years (max age = 5)
   - CHILD tier: 6–11 years (max age = 11), cost = 50% of adult rate
   - ADULT tier: 12+ years, cost = 100%
3. Organizer adjusts: FREE max age = 3, CHILD max age = 13, child cost = 60%
4. Organizer saves
5. System validates FREE max age (3) < CHILD max age (13) ✓
6. Settings are persisted to the event's ageTierConfig
7. Planning and cost views immediately reflect the new thresholds

#### Edge Cases
- **Scenario**: FREE tier max age equals CHILD tier max age  
  **Expected**: Rejected — FREE max age must be strictly less than CHILD max age

- **Scenario**: A threshold is set to 0 or a negative number  
  **Expected**: Rejected — all thresholds must be positive integers

- **Scenario**: Child cost percentage set to 0%  
  **Expected**: Allowed — children treated as free for cost purposes (distinct from the FREE age tier)

- **Scenario**: Child cost percentage set to 100%  
  **Expected**: Allowed — children billed at adult rate

- **Scenario**: Organizer resets to defaults  
  **Expected**: ApplicationSettings defaults are reapplied to the event

#### Dependencies
- E2-01: Event creation (event must exist)

---

### Story E2-03: Publish Event
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 2

**As an** organizer  
**I want to** publish my event once it is ready  
**So that** it becomes visible and invitations can be sent to family members

#### Acceptance Criteria
1. **Given** my event is in DRAFT status  
   **When** I choose to publish it  
   **Then** the event status changes to PUBLISHED

2. **Given** the event is PUBLISHED  
   **When** I attempt to change the title or dates  
   **Then** the system rejects the change with an explanation that these fields are locked after publishing

3. **Given** the event is PUBLISHED  
   **When** I attempt to update description, location, or banner image  
   **Then** the update is accepted (these fields remain editable — see E2-04)

4. **Given** the event is PUBLISHED  
   **When** invitations are sent  
   **Then** the invitation flow becomes available (gated on PUBLISHED status)

#### Happy Path
1. Organizer reviews the DRAFT event and confirms all details are correct
2. Organizer clicks "Publish Event"
3. System validates: title present, dates valid, RSVP deadline before start date
4. Status changes from DRAFT to PUBLISHED
5. Event detail page reflects PUBLISHED status
6. Organizer can now navigate to "Send Invitations" (E3-01)
7. Title and date fields are visually locked with an explanatory tooltip

#### Edge Cases
- **Scenario**: Event is missing required fields (e.g., location not set)  
  **Expected**: Publishing blocked; system lists missing required fields

- **Scenario**: RSVP deadline has already passed at publish time  
  **Expected**: Publishing blocked — cannot publish with an expired deadline

- **Scenario**: Organizer tries to publish an already PUBLISHED event  
  **Expected**: No-op or informational message; status unchanged

- **Scenario**: Organizer tries to publish a CANCELLED event  
  **Expected**: Rejected — cancelled events cannot be published directly

#### Dependencies
- E2-01: Event creation

---

### Story E2-04: Update Event Details
**Status**: 🔴 Not Started  
**Priority**: Medium  
**Story Points**: 3

**As an** organizer  
**I want to** update editable event details after creation or publication  
**So that** guests always see accurate information and planning stays current

#### Acceptance Criteria
1. **Given** the event is in DRAFT status  
   **When** I update any field (title, description, dates, location, RSVP deadline, lateRsvpWindowDays, banner image)  
   **Then** the update is accepted and persisted

2. **Given** the event is in PUBLISHED status  
   **When** I update the description, location, or banner image  
   **Then** the update is accepted and persisted

3. **Given** the event is in PUBLISHED status  
   **When** I attempt to update the title or start/end dates  
   **Then** the system rejects the change with a message explaining these are locked post-publication

4. **Given** the event is in PUBLISHED status and I change the RSVP deadline  
   **When** the update is saved  
   **Then** the late RSVP cutoff date is calculated as: event start date minus lateRsvpWindowDays calendar days; changing the RSVP deadline does not move this cutoff

5. **Given** the event is COMPLETED or CANCELLED  
   **When** I attempt any update  
   **Then** all edits are rejected — the event is read-only

6. **Given** the event is in DRAFT status and has scheduled meals
   **When** I change the start date
   **Then** the end date adjusts to preserve the inclusive number of days in the currently displayed range, and each meal date shifts by the same calendar-day offset, preserving its local time and linked planning data; the update is atomic and rejected if validation fails

#### Happy Path
1. Organizer opens the PUBLISHED event
2. Organizer clicks "Edit Details"
3. Title and date fields are locked (greyed out with tooltip)
4. Organizer updates location: "Domaine des Pins, Var, France"
5. Organizer updates RSVP deadline: pushed back by 5 days
6. System retains the late RSVP cutoff at event start date minus lateRsvpWindowDays; the new RSVP deadline must remain before the end of that cutoff date
7. Organizer saves; changes are persisted
8. Guests already invited see the updated location on their invitation page

#### Edge Cases
- **Scenario**: New RSVP deadline is after event start date  
  **Expected**: Rejected — same constraint as creation

- **Scenario**: Organizer changes the start date of a DRAFT event with scheduled meals
  **Expected**: The end date preserves the displayed inclusive duration (1–3 January moved to 15 February ends on 17 February); all meal dates shift by the start-date offset, local times and related RSVP/menu data remain unchanged, and invalid changes save nothing

- **Scenario**: After updating the RSVP deadline, the new RSVP deadline would be after the end of the late RSVP cutoff date
  **Expected**: System alerts organizer; organizer must also reduce lateRsvpWindowDays or reconsider the deadline

- **Scenario**: Organizer uploads a banner image URL that is not reachable  
  **Expected**: Accepted (URL stored as-is); system does not validate external URLs at save time

- **Scenario**: Organizer clears the description  
  **Expected**: Allowed — description is optional

#### Dependencies
- E2-01: Event creation
- E2-03: Publish event (for post-publication update rules)

---

### Story E2-05: Cancel Event
**Status**: 🔴 Not Started  
**Priority**: Medium  
**Story Points**: 2

**As an** organizer  
**I want to** cancel an event  
**So that** all invited guests are promptly notified and no further planning actions occur

#### Acceptance Criteria
1. **Given** an event is in DRAFT, PUBLISHED, or ACTIVE status  
   **When** I confirm cancellation  
   **Then** the event status changes to CANCELLED

2. **Given** the event was PUBLISHED or ACTIVE at cancellation time  
   **When** the cancellation is saved  
   **Then** a notification is sent to all guests who had received an invitation

3. **Given** an event is CANCELLED  
   **When** I attempt to reopen or edit it  
   **Then** no further status transitions or edits are permitted — cancellation is irreversible

4. **Given** I initiate cancellation  
   **When** the system prompts for confirmation  
   **Then** I must explicitly confirm before the cancellation is processed

#### Happy Path
1. Organizer opens the PUBLISHED event
2. Organizer clicks "Cancel Event"
3. System displays a confirmation dialog: "This action cannot be undone. All invited guests will be notified."
4. Organizer confirms
5. Event status changes to CANCELLED
6. System queues notifications to all guests who received an invitation
7. Guests receive a cancellation notice
8. Event detail page shows CANCELLED badge; all action buttons are disabled

#### Edge Cases
- **Scenario**: Organizer cancels a DRAFT event (no guests invited yet)  
  **Expected**: Allowed; status changes to CANCELLED; no notifications sent (no invitations exist)

- **Scenario**: Organizer accidentally clicks cancel and dismisses the confirmation  
  **Expected**: No action taken; event remains in its current status

- **Scenario**: Notification delivery fails for some guests  
  **Expected**: System logs failed notifications and surfaces them to the organizer for manual follow-up

- **Scenario**: Event is already COMPLETED  
  **Expected**: Cancellation rejected — a completed event cannot be cancelled retroactively

#### Dependencies
- E2-01: Event creation
- E3-01: Send invitations (for notification of invited guests)

---

### Story E2-06: View Event History
**Status**: 🔴 Not Started  
**Priority**: Low  
**Story Points**: 3

**As an** organizer  
**I want to** view a list of past events with attendance summaries and cost totals  
**So that** I can learn from previous cousinades and identify trends over time

#### Acceptance Criteria
1. **Given** I am an organizer with at least one past event  
   **When** I navigate to "Event History"  
   **Then** I see a list of past events (COMPLETED and CANCELLED) ordered by date descending

2. **Given** I view a past event in the history list  
   **When** the event card loads  
   **Then** I see: event title, dates, location, final confirmed attendee count, total cost, and response rate

3. **Given** I open a past event's detail view  
   **When** the page loads  
   **Then** all data is read-only; no editing actions are available

4. **Given** I view multiple past events  
   **When** I access the trends section  
   **Then** I see cross-event aggregates: average attendance, average response rate, and cost per head over time

#### Happy Path
1. Organizer navigates to "History"
2. System displays past events in reverse chronological order:
   - Summer Cousinade 2025 — 32 attendees, €1 840, 91% response rate
   - Winter Cousinade 2024 — 24 attendees, €1 120, 88% response rate
3. Organizer clicks on Summer Cousinade 2025
4. Detail page shows full read-only event data: attendance breakdown by status, cost breakdown by age tier, meal summary
5. Organizer returns to history list and views the Trends panel:
   - Attendance growth: +8 people (+25%) year-over-year
   - Average cost per head: €57
   - Response rate trend: stable at ~90%

#### Edge Cases
- **Scenario**: Organizer has no past events  
  **Expected**: Empty state with encouraging message and a prompt to create the first event

- **Scenario**: One past event was cancelled before any RSVPs were received  
  **Expected**: Event appears in history with 0 attendees and €0 cost; clearly labelled CANCELLED

- **Scenario**: Very large history (10+ events)  
  **Expected**: List is paginated; trends section still calculates across all events

- **Scenario**: Organizer attempts to edit data from a past event detail page  
  **Expected**: No edit controls are rendered; data is strictly read-only

#### Dependencies
- E2-01: Event creation (past events must have been created)
- E2-03: Publish event (for events that reached PUBLISHED and beyond)

---

## Epic Summary

**Total Stories**: 6  
**Total Story Points**: 18  
**Estimated Duration**: 2–3 sprints (2 weeks each)

### Priority Breakdown
- **High Priority**: 2 stories (E2-01, E2-03)
- **Medium Priority**: 3 stories (E2-02, E2-04, E2-05)
- **Low Priority**: 1 story (E2-06)

### Development Order (Recommended)
1. E2-01: Create event (foundation for all other epics)
2. E2-03: Publish event (gates invitation sending)
3. E2-02: Configure age tier settings (needed before cost and meal planning)
4. E2-04: Update event details (editorial flexibility post-publication)
5. E2-05: Cancel event (lifecycle completeness)
6. E2-06: View event history (retrospective; no blockers from other epics)

### Testing Strategy
- Unit tests for all status transition rules (DRAFT → PUBLISHED, any → CANCELLED)
- Unit tests for date and lateRsvpWindowDays validation constraints
- Unit tests for age tier threshold validation (FREE < CHILD required)
- Integration tests for publish flow (field lock enforcement post-publication)
- Integration tests for cancellation notification dispatch
- End-to-end test for full event lifecycle: create → configure → publish → cancel
