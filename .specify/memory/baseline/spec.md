# Feature Specification: Hestia Baseline

**Feature Branch**: `main / master`  
**Created**: 2026-02-25  
**Status**: Approved  

> **Note**: This is the baseline spec synthesized from the completed event storming workshop and domain model. All 12 hot spots are resolved. Use this as input when running `/speckit.plan` to generate the technical implementation plan.

---

## User Scenarios & Testing

### User Story 1 — Organizer Creates and Publishes Event (Priority: P1)

An organizer creates a cousinade event, configures RSVP deadline and age tier settings, then publishes it to start sending invitations.

**Why this priority**: Nothing else in the system works without an event. This is the root aggregate.

**Independent Test**: An organizer can create an event, configure all settings, and publish it. The event appears with PUBLISHED status and an invitation can be sent.

**Acceptance Scenarios**:

1. **Given** no event exists, **When** organizer creates event with title/dates/location/deadline, **Then** event is created in DRAFT status with default age tier config
2. **Given** event in DRAFT, **When** organizer configures `lateRsvpWindowDays` and `ageTierConfig`, **Then** settings are saved and will apply to all RSVPs for this event
3. **Given** event in DRAFT, **When** organizer publishes, **Then** status changes to PUBLISHED and invitations can be sent

---

### User Story 2 — Family Member RSVPs Before Deadline (Priority: P1)

A family member receives an invitation, clicks the link, and submits their full RSVP (attendance, dates, dietary restrictions, guests) before the deadline.

**Why this priority**: Core system function — the whole app exists to collect RSVPs.

**Independent Test**: A family member can submit a complete RSVP before the deadline and the organizer sees it in the dashboard.

**Acceptance Scenarios**:

1. **Given** invitation link, **When** family member opens it before deadline, **Then** full RSVP form is available (attendance, dates, meal preferences, dietary info, guests)
2. **Given** submitted RSVP, **When** deadline passes, **Then** form is locked — no edits possible for any role
3. **Given** RSVP with guests, **When** family member adds a Direct guest (email), **Then** guest receives their own invitation and submits RSVP independently; guest deadline = event RSVP deadline (not a new countdown)
4. **Given** RSVP with guests, **When** family member adds a Proxy guest (no email), **Then** family member submits RSVP on guest's behalf; guest deadline = event RSVP deadline

---

### User Story 3 — Late RSVP Submission (Priority: P2)

A NO_RESPONSE guest submits a first-time RSVP after the deadline, within the configured late RSVP window.

**Why this priority**: Core differentiator — Hestia never auto-declines non-responders.

**Independent Test**: A NO_RESPONSE guest can submit a limited RSVP after the deadline and the organizer is notified.

**Acceptance Scenarios**:

1. **Given** guest has NO_RESPONSE status and is within the late RSVP window, **When** they access invitation link, **Then** limited RSVP form is available (attendance + contributions only, no catering menu)
2. **Given** late RSVP submitted, **When** submission completes, **Then** status changes to LATE_RESPONSE and organizer receives in-app + email notification
3. **Given** existing ACCEPTED/DECLINED RSVP, **When** deadline passes, **Then** form is locked — LATE_RESPONSE path is not available (it is not a late edit)

---

### User Story 4 — Dual-Scenario Planning Dashboard (Priority: P1)

All planning views (accommodation, food, costs) always show two columns simultaneously: Confirmed (ACCEPTED + LATE_RESPONSE) and With Buffer (Confirmed + NO_RESPONSE).

**Why this priority**: This is the core product promise — organizers plan for both scenarios without toggling.

**Independent Test**: An organizer with a mix of ACCEPTED, DECLINED, and NO_RESPONSE guests sees both scenarios in accommodation, food, and cost views simultaneously, with correct counts.

**Acceptance Scenarios**:

1. **Given** guests with mixed statuses, **When** organizer views any planning view, **Then** both columns always visible: Confirmed and With Buffer — no toggle, no default
2. **Given** NO_RESPONSE guest in buffer calculation, **When** counted, **Then** counted as 1 adult, non-drinker, no unknown guests (fixed buffer assumptions)
3. **Given** a NO_RESPONSE guest submits LATE_RESPONSE, **When** planning views update, **Then** confirmed count increases, buffer count decreases

---

### User Story 5 — Bed Booking with Host Notification (Priority: P2)

A family member books a bed for specific nights. The house host and event organizer are both notified immediately.

**Why this priority**: Accommodation context is critical for multi-day events. The host notification is a key trust feature.

**Independent Test**: A family member books a bed; both the house host and organizer receive in-app + email notifications with full details.

**Acceptance Scenarios**:

1. **Given** ACCEPTED/LATE_RESPONSE guest, **When** they book a bed (any mode: OPEN/ASSIGNED/HYBRID), **Then** booking is created and house host + organizer notified (in-app + email; who, which bed, house, nights)
2. **Given** bed at capacity, **When** any user (including organizer) tries to add another booking, **Then** request is rejected — hard limit with no override
3. **Given** booking cancelled, **When** cancellation saved, **Then** house host + organizer notified (same channels and detail level as booking notification)

---

### User Story 6 — Catering Auto-Lock and Shopping List (Priority: P2)

When the RSVP deadline passes, catering quantities are automatically frozen. The organizer then generates a shopping list from the locked snapshot.

**Why this priority**: Enables the organizer to place a real catering order. The lock ensures data integrity.

**Independent Test**: After RSVP deadline passes, catering is locked (votes/quantities frozen). Organizer generates a printable shopping list.

**Acceptance Scenarios**:

1. **Given** RSVP deadline passes, **When** system processes deadline, **Then** CateringStatus changes to LOCKED automatically, lockedQuantitiesSnapshot frozen on each Meal
2. **Given** catering locked, **When** organizer opens shopping list, **Then** list reflects locked snapshot (not live data); contributions subtracted from catering quantities
3. **Given** catering locked, **When** LATE_RESPONSE guest submits, **Then** their contribution is recorded but does NOT update the locked snapshot

---

### User Story 7 — Cost Splitting with Age Tiers and Alcohol Isolation (Priority: P3)

The organizer calculates per-person costs. Food and alcohol are tracked separately. Age tiers (FREE/CHILD/ADULT) apply. Host family members pay for their guests.

**Why this priority**: Financial fairness is the last step before attendees settle up. Depends on all other data being complete.

**Independent Test**: With a known set of attendees and expenses, the system produces correct per-person bills following the cost formula.

**Acceptance Scenarios**:

1. **Given** expenses with alcohol separated, **When** cost split calculated, **Then** alcohol costs are shared only among adult drinkers who attended each meal; non-drinkers and all children excluded
2. **Given** family member with guests, **When** bill calculated, **Then** family member's bill includes their own meals + all their guests' meals (at respective age-tier rates)
3. **Given** dual-scenario setting, **When** viewing costs, **Then** both confirmed and with-buffer cost estimates always visible simultaneously

---

### Edge Cases

- **Deadline boundary**: RSVP submitted at exactly the deadline second is counted as on-time
- **Guest status propagation**: If a family member DECLINES, all their guests are auto-DECLINED; if they re-accept, guests reset to PENDING (previous status not restored; Direct guests notified to re-submit)
- **Hard capacity**: Accommodation capacity never exceeded regardless of who is booking or what mode is used
- **LATE_RESPONSE scope**: Cannot select from catering menu; limited to attendance + contributions only

---

## Requirements

### Functional Requirements

- **FR-001**: System MUST enforce hard RSVP deadline lock — submitted RSVPs cannot be modified after deadline for any role
- **FR-002**: System MUST support LATE_RESPONSE as first-time post-deadline submission (NO_RESPONSE guests only), limited to attendance + contributions
- **FR-003**: System MUST always display Confirmed and With-Buffer scenarios simultaneously in all planning views — no toggle
- **FR-004**: System MUST notify house host AND event organizer (in-app + email) on every bed booking or cancellation
- **FR-005**: System MUST enforce accommodation hard capacity — overbooking never allowed
- **FR-006**: System MUST automatically lock catering quantities at the RSVP deadline (CateringStatus → LOCKED, immutable)
- **FR-007**: System MUST separate alcohol costs — only adult declared-drinkers pay alcohol; children never charged
- **FR-008**: System MUST support Guest entity in Direct mode (email, self-RSVP) and Proxy mode (host submits)
- **FR-009**: System MUST propagate family member RSVP status to linked guests; re-accept resets guests to PENDING
- **FR-010**: System MUST pre-fill dietary restrictions from user profile at RSVP time (require explicit confirmation, no silent carry-over)

### Key Entities

- **Event**: Root aggregate. Fields: title, dates, rsvpDeadline, lateRsvpWindowDays, ageTierConfig, organizerId
- **RSVP**: Guest response. Statuses: PENDING → ACCEPTED/DECLINED/NO_RESPONSE → LATE_RESPONSE. Locked after deadline.
- **Guest**: Added by Family Member. Modes: DIRECT (own RSVP) / PROXY (host submits). Status follows host.
- **Accommodation**: Sleeping spot in a House. BookingMode: OPEN/ASSIGNED/HYBRID. Hard capacity enforced.
- **House**: Physical location with host_user_id (notified on every booking/cancellation).
- **Meal**: Scheduled meal with CateringStatus (UNLOCKED/LOCKED). lockedQuantitiesSnapshot is immutable after lock.
- **Expense**: Recorded cost with mandatory alcohol separation. Per-meal-attended split basis.
- **ApplicationSettings**: Singleton. Stores global reminder cap, defaultLateRsvpWindowDays, defaultAgeTierConfig.

---

## Success Criteria

### Measurable Outcomes

- **SC-001**: Organizer can create, configure, and publish an event in under 10 minutes
- **SC-002**: Family member can complete RSVP in under 5 minutes
- **SC-003**: House host and organizer receive bed booking notification within 30 seconds of booking
- **SC-004**: Catering lock triggers automatically within 1 minute of RSVP deadline passing
- **SC-005**: All planning views (accommodation, food, costs) show both scenarios with zero manual calculation by organizer
- **SC-006**: System correctly calculates per-person cost split for events with mixed age tiers and drinker/non-drinker split

---

## Source Documents

All domain decisions are documented and committed:
- **Event Storming**: `docs/domain/event-storming-workshop.md` (v1.2, all 12 hot spots resolved)
- **Domain Entities**: `docs/domain/entities/` (accommodation, event, expense, guest, invitation, meal, rsvp, user, application-settings)
- **Enumerations**: `docs/domain/enums.md`
- **User Stories**: `docs/user-stories/` (42 stories across 6 epics, 139 total story points)
- **Constitution**: `.specify/memory/constitution.md` (v1.0.0)
