# Epic 4: Accommodation Management

**Epic Owner**: Organizer  
**Status**: 🔴 Not Started  
**Priority**: HIGH (Primary Feature)

## Epic Description
Complete accommodation management system for multi-night events, covering house and bed setup, self-service and organizer-assigned bookings, night-by-night occupancy tracking, and dual-scenario (confirmed vs. with-buffer) planning. Bookings are per night, capacity is a hard limit with no override for any role, and both the house host and the event organizer are notified on every booking and cancellation.

## Epic Goals
- Allow organizers to configure houses, rooms, and beds with flexible booking modes
- Enable family members to self-book available beds for specific nights
- Allow organizers to assign beds to guests with past-event placement hints
- Enforce hard capacity limits at all times — overbooking is never permitted
- Notify house host and organizer on every booking and cancellation (in-app + email)
- Give organizers a night-by-night occupancy view showing both confirmed and with-buffer counts

---

## User Stories

### Story E4-01: Set Up Houses and Rooms
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 5

**As an** organizer  
**I want to** add houses and their rooms/beds to an event  
**So that** family members know what sleeping arrangements are available and where

#### Acceptance Criteria
1. **Given** I am setting up accommodation for an event  
   **When** I add a house with name, address, host user, total capacity, and arrival instructions  
   **Then** the house is saved and appears in the accommodation overview

2. **Given** a house exists  
   **When** I add a bed with bed type, capacity, floor, accessibility flag, amenities, and booking mode  
   **Then** the bed is linked to the house and becomes visible to guests (if mode allows)

3. **Given** I add a bed with booking mode ASSIGNED  
   **When** I save it without setting a guest  
   **Then** the system rejects the save and requires me to specify an assigned guest

4. **Given** a house and its beds are set up  
   **When** I view the accommodation overview  
   **Then** I see the house with all its rooms, total capacity, and each bed's booking mode

#### Happy Path
1. Organizer navigates to "Accommodation" section of the event
2. Organizer clicks "Add House" and fills in:
   - Name (e.g., "Uncle Pierre's House")
   - Address
   - Host user (selected from family member list)
   - Total capacity
   - Arrival instructions (e.g., "Key under the mat, ring the bell on arrival")
3. House is saved and shown in the accommodation list
4. Organizer clicks "Add Room / Bed" within the house and fills in:
   - Room name (e.g., "Master Bedroom")
   - Bed type (QUEEN_BED, BUNK_BED, etc.)
   - Capacity (1–4)
   - Floor (optional, 0 = ground)
   - Accessible (yes/no)
   - Amenities (ensuite bathroom, WiFi, etc.)
   - Booking mode (OPEN / ASSIGNED / HYBRID)
   - Notes / special instructions
5. Bed is saved and linked to the house
6. Organizer repeats for all rooms/beds across all houses
7. Accommodation overview shows all houses with room counts and total capacity

#### Edge Cases
- **Scenario**: Host user is not a family member of the event
  - **Expected**: System prevents selection; host must be an existing family member

- **Scenario**: Total capacity of house is set lower than the sum of bed capacities
  - **Expected**: System warns organizer of mismatch; saving is allowed but flagged

- **Scenario**: Organizer sets booking mode to ASSIGNED but does not select a guest
  - **Expected**: Save is blocked; error message asks for an assigned guest

- **Scenario**: Organizer tries to delete a house that already has confirmed bookings
  - **Expected**: Deletion is blocked; organizer must cancel all bookings first

- **Scenario**: Bed type is CRIB but capacity is set to 2
  - **Expected**: System warns that typical crib capacity is 1; allows save with confirmation

#### Technical Notes
- Houses stored in `houses` table with `host_user_id` FK to `users`
- Beds stored in `accommodations` table with `house_id` FK
- `ASSIGNED` mode requires `assigned_to_user_id` (VR-A-006)
- Booking mode changeable by organizer at any time

#### Dependencies
- E2-01: Event creation
- E1-03: Family member management (to select host user)

---

### Story E4-02: Self-Service Bed Booking (Open Mode)
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 5

**As a** family member with ACCEPTED or LATE_RESPONSE status  
**I want to** browse available beds and book one for specific nights  
**So that** I have a confirmed place to sleep during the event

#### Acceptance Criteria
1. **Given** I have ACCEPTED or LATE_RESPONSE RSVP status  
   **When** I open the accommodation page  
   **Then** I see all beds with OPEN or HYBRID booking mode that still have availability

2. **Given** I am browsing beds  
   **When** I apply filters (house, bed type, accessibility, nights)  
   **Then** the list updates to show only matching available beds

3. **Given** I select a bed and choose nights  
   **When** I confirm the booking  
   **Then** the booking is recorded, the bed's availability is updated, and I receive a confirmation

4. **Given** a booking is confirmed  
   **When** the system processes it  
   **Then** the house host AND the event organizer both receive an in-app notification AND an email containing: my name, bed details (room name + bed type), house name, and list of booked nights

5. **Given** a bed has reached its maximum capacity for a given night  
   **When** I attempt to book that bed for that night  
   **Then** the system rejects the booking with a clear "no availability" message — no override exists

#### Happy Path
1. Family member (ACCEPTED) navigates to "Accommodation" page
2. Page shows available beds grouped by house
3. Family member filters by: house = "Uncle Pierre's", accessibility = yes, nights = Friday + Saturday
4. System shows matching beds with availability per night
5. Family member selects "Ground Floor Guest Room — Double Bed"
6. Family member picks Friday and Saturday nights
7. Family member reviews and confirms the booking
8. System creates one booking record per night selected
9. Family member sees confirmation with house name and arrival instructions
10. House host receives in-app notification + email: "Marie Dupont booked Ground Floor Guest Room (Double Bed) — Uncle Pierre's House — Friday, Saturday"
11. Event organizer receives the same notification

#### Edge Cases
- **Scenario**: Family member has PENDING or DECLINED RSVP status
  - **Expected**: Accommodation booking is not accessible; member is prompted to confirm RSVP first

- **Scenario**: Bed reaches full capacity while family member is on the booking form
  - **Expected**: System rejects on submit with "This bed is no longer available for the selected night(s)"; no partial booking created

- **Scenario**: Family member tries to book the same bed for a night they already booked
  - **Expected**: System rejects with a duplicate booking error

- **Scenario**: All beds in a house are fully booked
  - **Expected**: House is shown with a "No availability" label; member can check other houses

- **Scenario**: Family member books for a night outside the event date range
  - **Expected**: System only presents event nights as selectable; out-of-range nights are never shown

#### Technical Notes
- Booking eligibility gated on RSVP status (`ACCEPTED` or `LATE_RESPONSE`)
- Capacity check uses pessimistic locking to prevent concurrent overbooking
- One `accommodation_bookings` row created per night
- Triggers `AccommodationBooked` and `HostNotifiedOfBooking` domain events
- Online only — no offline mode

#### Dependencies
- E4-01: House and bed setup
- E3-02: RSVP submission (status must be ACCEPTED or LATE_RESPONSE)

---

### Story E4-03: Organizer Assigns Bed
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 3

**As an** organizer  
**I want to** assign a specific bed to a specific guest for specific nights  
**So that** I can manage sleeping arrangements for ASSIGNED-mode beds and help guests recreate familiar placements

#### Acceptance Criteria
1. **Given** I am assigning a bed  
   **When** I select a guest, a bed (any mode), and specific nights  
   **Then** the system records the assignment and updates the bed's availability for those nights

2. **Given** I am viewing the assignment screen  
   **When** a guest attended a previous event  
   **Then** the system shows a hint "Last event: [House Name], [Room Name]" next to that guest's name — this is informational only; no bed is auto-booked

3. **Given** an assignment is saved  
   **When** the system processes it  
   **Then** the house host AND the event organizer both receive an in-app notification AND an email with: guest name, bed details, house name, and nights assigned

4. **Given** the target bed is already at full capacity for a selected night  
   **When** I attempt to assign it  
   **Then** the system blocks the assignment with a capacity error — no override exists even for the organizer

#### Happy Path
1. Organizer navigates to "Accommodation" → "Assign Beds"
2. Organizer selects guest: "Jean Martin"
3. System shows hint: "Last event: Aunt Sophie's House, Blue Room" (informational)
4. Organizer ignores hint and selects "Uncle Pierre's House — Master Bedroom" for Friday + Saturday
5. System validates capacity: bed has 2 spots, currently 0 booked — OK
6. Organizer confirms assignment
7. Booking is recorded; bed state updates
8. House host receives in-app + email notification: "Jean Martin assigned to Master Bedroom (Queen Bed) — Uncle Pierre's House — Friday, Saturday"
9. Organizer receives the same notification

#### Edge Cases
- **Scenario**: Organizer tries to assign a bed that is already full for the selected night
  - **Expected**: Assignment blocked; system shows current occupancy and suggests alternative beds

- **Scenario**: Organizer tries to assign a bed to a guest with DECLINED status
  - **Expected**: System warns that the guest is not attending; assignment is blocked

- **Scenario**: Past-event hint is displayed for a guest who attended multiple previous events
  - **Expected**: Show hint from the most recent previous event only

- **Scenario**: No previous event data exists for a guest
  - **Expected**: No hint shown; field is simply absent for that guest

- **Scenario**: Organizer assigns a HYBRID bed that the guest had already self-booked
  - **Expected**: System detects conflict and asks organizer to confirm overwrite or cancel

#### Technical Notes
- Past assignment hint sourced from previous events' `accommodation_bookings` records (read-only, informational)
- Hard capacity enforced identically for organizer and family member (BR-A-002)
- Triggers `AccommodationAssigned` and `HostNotifiedOfBooking` domain events
- ASSIGNED-mode beds are only actionable by the organizer; OPEN/HYBRID beds can also be acted on by organizer

#### Dependencies
- E4-01: House and bed setup
- E3-02: RSVP submission (guest must have valid status)

---

### Story E4-04: Cancel Bed Booking
**Status**: 🔴 Not Started  
**Priority**: Medium  
**Story Points**: 3

**As a** family member  
**I want to** cancel my bed booking  
**So that** I can free up the spot if my plans change and others can use it

#### Acceptance Criteria
1. **Given** I have an active bed booking  
   **When** I cancel it  
   **Then** the booking is marked cancelled and the bed becomes available for those nights immediately

2. **Given** a cancellation is processed  
   **When** the system confirms it  
   **Then** the house host AND the event organizer both receive an in-app notification AND an email containing: my name, bed details, house name, and the cancelled nights

3. **Given** the cancellation completes  
   **When** I view my bookings  
   **Then** the cancelled booking no longer appears as active

#### Happy Path
1. Family member navigates to "My Accommodation" or "My Booking" view
2. Family member sees their current booking: "Uncle Pierre's House — Master Bedroom — Friday, Saturday"
3. Family member clicks "Cancel Booking"
4. System asks for confirmation: "Are you sure? This will free up the bed for others."
5. Family member confirms
6. Booking status set to CANCELLED; bed availability updated immediately
7. House host receives in-app + email: "Marie Dupont cancelled booking for Master Bedroom (Queen Bed) — Uncle Pierre's House — Friday, Saturday"
8. Event organizer receives the same notification
9. Family member sees empty "My Accommodation" view with option to book again

#### Edge Cases
- **Scenario**: Family member tries to cancel a booking after the event has started
  - **Expected**: Cancellation is blocked with a message explaining the event is underway; organizer must handle it manually

- **Scenario**: Organizer cancels a booking on behalf of a guest
  - **Expected**: Allowed; same notifications sent (host + organizer), guest also notified separately

- **Scenario**: Notification delivery fails (email or in-app)
  - **Expected**: System retries; logs the failure; does not roll back the cancellation

- **Scenario**: Family member cancels only some nights of a multi-night booking
  - **Expected**: System supports partial cancellation per night; remaining nights stay active

#### Technical Notes
- Sets `status = 'CANCELLED'` and `cancelled_at` timestamp in `accommodation_bookings`
- Triggers `BookingCancelled` and `HostNotifiedOfCancellation` domain events
- Availability recalculated immediately after cancellation
- No undo — family member must re-book if cancellation was accidental

#### Dependencies
- E4-02: Self-service bed booking (or E4-03 for organizer-assigned bookings)

---

### Story E4-05: View Accommodation Overview (Organizer)
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 5

**As an** organizer  
**I want to** see a night-by-night occupancy map across all houses  
**So that** I can identify gaps, spot unassigned guests, and plan for both confirmed and potential attendance

#### Acceptance Criteria
1. **Given** I view the accommodation overview  
   **When** beds and bookings exist  
   **Then** I see a grid showing each bed's occupancy for each event night

2. **Given** the overview is displayed  
   **When** I look at any bed or house  
   **Then** I see two occupancy counts side by side: **Confirmed** (ACCEPTED + LATE_RESPONSE) and **With Buffer** (Confirmed + NO_RESPONSE) — both always visible simultaneously, no toggle

3. **Given** the overview is displayed  
   **When** some guests have no bed booking  
   **Then** I see a list of "Unassigned Guests" who still need accommodation

4. **Given** I look at any specific night column  
   **When** a bed is fully booked for that night  
   **Then** it is clearly marked as full; available beds show remaining capacity

#### Happy Path
1. Organizer opens "Accommodation Overview"
2. Top summary shows:
   - Total beds: 18 | Confirmed occupancy: 14 | With-buffer occupancy: 17
   - Shown side by side (green for confirmed, yellow for buffer)
3. Grid below shows all houses, each with rows for their beds and columns for each event night (e.g., Fri / Sat / Sun)
4. Each cell shows: booked / capacity (e.g., "2/2 🔴 Full" or "1/2 🟢 1 left")
5. "Unassigned Guests" panel shows: 3 guests with ACCEPTED status but no bed booking for Saturday night
6. Organizer clicks a guest in the unassigned list and is taken directly to the assign-bed flow (E4-03)
7. Organizer can export the overview to PDF/CSV

#### Edge Cases
- **Scenario**: No bookings have been made yet
  - **Expected**: Grid shows all beds as empty; unassigned list shows all ACCEPTED/LATE_RESPONSE guests

- **Scenario**: A house has no beds set up
  - **Expected**: House is shown in the grid with a "No beds configured" message

- **Scenario**: A guest is booked for Friday but not Saturday
  - **Expected**: Shown as unassigned for Saturday specifically; Friday cell shows their booking

- **Scenario**: Buffer scenario equals confirmed scenario (all guests responded)
  - **Expected**: Both columns show the same numbers; no buffer delta displayed

#### Technical Notes
- Night-by-night query using `accommodation_bookings` joined on `night_date`
- Dual-scenario counts: confirmed = RSVP status IN ('ACCEPTED', 'LATE_RESPONSE'); buffer = adds 'NO_RESPONSE'
- Both counts always displayed — no user toggle (design requirement)
- Color scheme: green for confirmed, yellow for buffer (consistent with Epic 3 dashboard)
- Consider materialized view for performance on large events

#### Dependencies
- E4-01: House and bed setup
- E4-02 / E4-03: Bookings must exist to show occupancy
- E3-05: Attendance dashboard (for RSVP status data)
- E3-07: Dual-scenario planning (consistent visual language)

---

### Story E4-06: View My Booking (Family Member)
**Status**: 🔴 Not Started  
**Priority**: Medium  
**Story Points**: 2

**As a** family member  
**I want to** see my current bed booking with house details and arrival instructions  
**So that** I know exactly where I'm sleeping and how to get in

#### Acceptance Criteria
1. **Given** I have an active bed booking  
   **When** I open "My Accommodation"  
   **Then** I see: house name, room name, bed type, booked nights, and arrival instructions

2. **Given** I am viewing my booking  
   **When** I want to cancel  
   **Then** I can initiate cancellation directly from this view (flows into E4-04)

3. **Given** I have no active booking  
   **When** I open "My Accommodation"  
   **Then** I see a prompt to browse available beds (links to E4-02)

#### Happy Path
1. Family member opens "My Accommodation"
2. View shows:
   - House: "Uncle Pierre's House" — Address: 12 Rue des Cousins, Lyon
   - Room: Master Bedroom — Queen Bed
   - Nights: Friday July 12 + Saturday July 13
   - Arrival instructions: "Key under the mat, ring the bell on arrival"
3. "Cancel Booking" button visible at the bottom
4. Family member can tap/click the address to open in maps

#### Edge Cases
- **Scenario**: Family member has bookings in multiple houses across different nights
  - **Expected**: All bookings shown, grouped by house/room, each with its own cancel option

- **Scenario**: Family member's booking was cancelled by the organizer
  - **Expected**: View shows "Your booking was cancelled" with a prompt to re-book

- **Scenario**: Arrival instructions have not been set for the house
  - **Expected**: Field is hidden or shows "No arrival instructions provided"

#### Technical Notes
- Query `accommodation_bookings` for current user, status = 'CONFIRMED'
- Join to `accommodations` and `houses` to retrieve room and arrival instruction details
- Online only — no offline mode

#### Dependencies
- E4-02 / E4-03: Booking must exist
- E4-04: Cancel booking (linked action)

---

## Epic Summary

**Total Stories**: 6  
**Total Story Points**: 23  
**Estimated Duration**: 3–4 sprints (2 weeks each)

### Priority Breakdown
- **High Priority**: 4 stories (E4-01, E4-02, E4-03, E4-05)
- **Medium Priority**: 2 stories (E4-04, E4-06)

### Development Order (Recommended)
1. E4-01: Set up houses and rooms (foundation)
2. E4-02: Self-service bed booking (core family member flow)
3. E4-03: Organizer assigns bed (organizer control flow)
4. E4-04: Cancel bed booking (lifecycle management)
5. E4-05: Accommodation overview (organizer visibility)
6. E4-06: View my booking (family member visibility)

### Key Constraints (Non-Negotiable)
- **Hard capacity limit**: overbooking is never allowed under any circumstance, for any role — no override, no admin bypass
- **RSVP gate**: self-service booking requires ACCEPTED or LATE_RESPONSE status
- **Dual notification**: every booking AND every cancellation triggers in-app + email to both the house host (`host_user_id`) and the event organizer
- **Dual scenario**: confirmed and with-buffer counts are always shown simultaneously — no toggle
- **Online only**: no offline mode

### Testing Strategy
- Unit tests for capacity enforcement (concurrent booking attempts)
- Unit tests for RSVP status gate (PENDING/DECLINED blocked)
- Integration tests for notification dispatch (booking + cancellation)
- Integration tests for dual-scenario occupancy calculations
- E2E tests for self-service booking flow and organizer assignment flow
- Load tests for concurrent booking on the same bed/night
