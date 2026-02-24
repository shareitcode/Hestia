# Epic 3: RSVP & Attendance Tracking

**Epic Owner**: Organizer  
**Status**: 🔴 Not Started  
**Priority**: HIGH (Primary Feature)

## Epic Description
Complete invitation and RSVP management system including deadline tracking, automated/manual reminders, multi-status tracking (Pending, Accepted, Declined, No Response, Late Response), and dual-scenario planning dashboards (confirmed vs. with buffer).

## Epic Goals
- Send invitations with clear RSVP deadlines
- Track responses in real-time with multiple statuses
- Automate reminder system to improve response rates
- Handle post-deadline scenarios gracefully (No Response ≠ Declined)
- Provide organizers with dual-scenario planning views (confirmed + buffer)
- Enable late responses without penalties

---

## User Stories

### Story E3-01: Send Event Invitations
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 5

**As an** organizer  
**I want to** send invitations to family members with an RSVP deadline  
**So that** guests know about the event and when they need to respond

#### Acceptance Criteria
1. **Given** I have created an event with details
   **When** I select family members and set an RSVP deadline date
   **Then** invitations are sent via email/SMS with unique invitation links

2. **Given** an invitation is sent
   **When** the guest receives it
   **Then** they see event details, deadline countdown, and RSVP link

3. **Given** invitations are being sent
   **When** I customize the invitation message
   **Then** the personalized message appears in all invitations

#### Happy Path
1. Organizer creates event with all details filled
2. Organizer navigates to "Send Invitations" section
3. Organizer selects family members from list (or imports CSV)
4. Organizer sets RSVP deadline (e.g., "March 15, 2026 at 11:59 PM")
5. Organizer optionally customizes invitation message
6. System generates unique invitation links for each guest
7. System sends emails/SMS to all selected guests
8. Organizer sees confirmation with list of sent invitations
9. Guests receive invitations with clickable link and deadline

#### Edge Cases
- **Scenario**: Guest email is invalid
  - **Expected**: System shows validation error before sending, allows organizer to correct

- **Scenario**: Deadline date is in the past
  - **Expected**: System prevents setting past deadline, shows error message

- **Scenario**: Guest has already been invited
  - **Expected**: System asks organizer to confirm resend or skip

- **Scenario**: No deadline is set
  - **Expected**: System requires deadline before allowing send

- **Scenario**: Email/SMS service fails
  - **Expected**: System logs failed invitations, allows retry, notifies organizer

- **Scenario**: Guest doesn't have email or phone
  - **Expected**: System generates sharable invitation link for manual distribution

#### Technical Notes
- Store invitation tokens with expiration
- Track invitation sent timestamp
- Support bulk email sending with rate limiting
- Include calendar file attachment (.ics)

#### Dependencies
- E2-01: Event creation
- E1-01: User authentication
- E1-03: Guest management

---

### Story E3-02: Guest Submits RSVP
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 5

**As a** family member  
**I want to** submit my RSVP with attendance details  
**So that** the organizer knows if I'm coming and can plan accordingly

#### Acceptance Criteria
1. **Given** I receive an invitation link
   **When** I click the link
   **Then** I see the RSVP form with event details and deadline

2. **Given** I'm on the RSVP form
   **When** I select "Attending" and submit required details
   **Then** my response is recorded as "Accepted" status

3. **Given** I'm on the RSVP form
   **When** I select "Not Attending" and submit
   **Then** my response is recorded as "Declined" status

4. **Given** I submit my RSVP before the deadline
   **When** submission completes
   **Then** I receive confirmation and organizer is notified

#### Happy Path
1. Guest receives invitation email/SMS
2. Guest clicks unique invitation link
3. System shows event details with deadline countdown
4. Guest logs in or registers (if first time)
5. Guest selects "Attending" or "Not Attending"
6. If attending, guest fills in:
   - Number of adults and children attending
   - Arrival date/time
   - Departure date/time
   - Which meals attending (Friday dinner, Saturday breakfast, etc.)
   - Dietary restrictions
   - Special requirements
   - Optional comments
7. Guest reviews and submits RSVP
8. System shows confirmation message
9. Guest receives confirmation email
10. Organizer receives notification of new response

#### Edge Cases
- **Scenario**: Invitation link is expired or invalid
  - **Expected**: Show error message with contact organizer option

- **Scenario**: Guest tries to RSVP after deadline
  - **Expected**: Allow submission but mark as "Late Response" status

- **Scenario**: Guest doesn't fill required fields
  - **Expected**: Highlight missing fields, prevent submission until complete

- **Scenario**: Guest closes browser mid-form
  - **Expected**: Save draft automatically, allow resuming later

- **Scenario**: Guest wants to change RSVP before deadline
  - **Expected**: Allow editing anytime before the RSVP deadline; form shows "deadline in X days" reminder

- **Scenario**: Guest wants to change RSVP after deadline
  - **Expected**: Form is locked with a clear message explaining why; no override exists for any role (including organizer)

- **Scenario**: Guest brings 10+ people
  - **Expected**: System accepts but flags for organizer review

- **Scenario**: Arrival date is after departure date
  - **Expected**: Show validation error, prevent submission

- **Scenario**: Guest selects meal times outside event dates
  - **Expected**: Only show meals within event date range

#### Technical Notes
- Validate all inputs on client and server side
- Track RSVP submission timestamp
- Store RSVP history for audit trail
- Send transactional emails (confirmation, updates)

#### Dependencies
- E3-01: Send invitations
- E1-01: User authentication
- E2-01: Event creation (event must exist)

---

### Story E3-03: Configure Automatic Reminder Schedule
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 3

**As an** organizer  
**I want to** configure when automatic reminders are sent  
**So that** I can improve response rates without manual follow-up

#### Acceptance Criteria
1. **Given** I have sent invitations with a deadline
   **When** I configure reminder schedule
   **Then** system automatically sends reminders at specified intervals

2. **Given** I set reminders (e.g., 2 weeks before, 1 week before, 3 days before)
   **When** those dates arrive
   **Then** system sends reminders only to guests with "Pending" status

3. **Given** a guest responds
   **When** their status changes from "Pending"
   **Then** they stop receiving automatic reminders

4. **Given** a user has opted out of reminders in their profile
   **When** the system sends scheduled reminders
   **Then** that user is excluded, UNLESS the organizer marks the reminder as "urgent" (which overrides the opt-out)

5. **Given** the global reminder cap is reached for a guest
   **When** the system would schedule another reminder
   **Then** no further reminders are sent to that guest for this event (cap is set application-wide, not per event)

#### Happy Path
1. Organizer creates event and sets RSVP deadline
2. Organizer navigates to "Reminder Settings"
3. Organizer enables automatic reminders
4. Organizer configures schedule:
   - First reminder: 14 days before deadline
   - Second reminder: 7 days before deadline
   - Final reminder: 3 days before deadline
5. Organizer saves settings
6. System automatically sends reminders at configured times
7. Only guests with "Pending" status receive reminders
8. Each reminder includes deadline and direct RSVP link

#### Edge Cases
- **Scenario**: Deadline is less than 14 days away
  - **Expected**: Only send reminders that fit within time remaining

- **Scenario**: All guests have responded
  - **Expected**: Skip scheduled reminders (no one to remind)

- **Scenario**: Guest responds between reminders
  - **Expected**: Remove from next reminder batch

- **Scenario**: Organizer changes deadline date
  - **Expected**: Recalculate reminder schedule automatically

- **Scenario**: Email service fails during scheduled send
  - **Expected**: Retry failed emails, log failures, notify organizer

- **Scenario**: Organizer disables automatic reminders mid-cycle
  - **Expected**: Cancel all pending scheduled reminders immediately

#### Technical Notes
- Use scheduled job system (cron or queue)
- Check reminder eligibility before sending
- Track reminder history per guest
- Allow organizer to preview reminder content
- Support timezone handling for deadline calculation
- Respect user notification opt-out preferences (stored on User profile)
- Enforce global maximum reminder count (configured in ApplicationSettings, shared across all events)
- Organizer-flagged urgent reminders override user opt-out

#### Dependencies
- E3-01: Send invitations
- E3-02: RSVP submission (to track status changes)

---

### ~~Story E3-04: Send Manual Reminders~~ → REMOVED (HS-11)
**Status**: ❌ Removed — ruled out by business decision  

> **HS-11 Resolution**: The organizer cannot send manual one-off reminders outside the automated reminder schedule. Only the configured schedule applies. There is no ad-hoc send capability.
>
> The organizer controls reminder timing and frequency by configuring the reminder schedule (E3-03). Urgent override of user opt-out is available through the schedule's urgency flag, not through ad-hoc sends.
>
> *See `docs/domain/event-storming-workshop.md` HS-11 for full resolution.*

---

### Story E3-05: View Attendance Dashboard with Status Tracking
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 5

**As an** organizer  
**I want to** see real-time attendance status with multiple categories  
**So that** I can track who responded and plan accordingly

#### Acceptance Criteria
1. **Given** invitations have been sent
   **When** I view the attendance dashboard
   **Then** I see guest list with status for each (Pending/Accepted/Declined/No Response/Late Response)

2. **Given** the dashboard displays statuses
   **When** guests respond
   **Then** their status updates in real-time without page refresh

3. **Given** I'm viewing the dashboard
   **When** I filter by status
   **Then** I see only guests matching that status

4. **Given** deadline has passed
   **When** guests haven't responded
   **Then** their status automatically changes from "Pending" to "No Response"

#### Happy Path
1. Organizer navigates to "Attendance Dashboard"
2. Dashboard loads with guest list and statistics
3. Top section shows:
   - Total invited: 35
   - Accepted: 18
   - Declined: 4
   - Pending: 10 (before deadline)
   - No Response: 3 (after deadline)
   - Late Response: 0
   - Response rate: 63%
4. Visual charts show status breakdown (pie chart)
5. Guest list shows each person with:
   - Name
   - Status (color-coded badge)
   - RSVP date (if responded)
   - Number of attendees
   - Days until deadline (for Pending)
   - Contact info
6. Organizer can filter, sort, search guests
7. Organizer can export list to CSV/PDF

#### Edge Cases
- **Scenario**: Deadline just passed
  - **Expected**: System runs job to update all "Pending" to "No Response"

- **Scenario**: Guest responds after being marked "No Response"
  - **Expected**: Status changes to "Late Response", organizer notified

- **Scenario**: No guests have responded yet
  - **Expected**: Show encouraging message, not empty state

- **Scenario**: All guests responded
  - **Expected**: Show celebration message, 100% response rate

- **Scenario**: Guest changes from Accepted to Declined
  - **Expected**: Update status, notify organizer of change, track history

- **Scenario**: Large guest list (100+)
  - **Expected**: Paginate results, maintain performance

- **Scenario**: Multiple organizers view simultaneously
  - **Expected**: Real-time updates via WebSocket for all viewers

#### Technical Notes
- Use WebSocket or SSE for real-time updates
- Cache dashboard statistics for performance
- Color coding: Green (Accepted), Yellow (Pending/No Response), Red (Declined), Gray (Late Response)
- Schedule automated job to run at deadline time

#### Dependencies
- E3-01: Send invitations
- E3-02: RSVP submission

---

### Story E3-06: Automated Post-Deadline Status Change
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 3

**As the** system  
**I want to** automatically change "Pending" to "No Response" after deadline  
**So that** organizers can distinguish between non-responses and declinations

#### Acceptance Criteria
1. **Given** the RSVP deadline has passed
   **When** the system runs its scheduled job
   **Then** all guests with "Pending" status change to "No Response"

2. **Given** status changed to "No Response"
   **When** this occurs
   **Then** organizer receives summary notification

3. **Given** a guest had "No Response" status
   **When** they submit RSVP later
   **Then** status changes to "Late Response"

#### Happy Path
1. Deadline set for March 15, 2026 at 11:59 PM
2. March 16, 2026 at 12:00 AM, system runs scheduled job
3. System queries all guests with "Pending" status for this event
4. System updates their status to "No Response"
5. System logs the status changes
6. System sends organizer summary email:
   - "RSVP deadline passed. 8 guests haven't responded yet."
   - List of non-responsive guests with contact info
7. Dashboard reflects updated statuses immediately

#### Edge Cases
- **Scenario**: Guest submits RSVP at exactly 11:59:59 PM
  - **Expected**: Counts as on-time, status = "Accepted" (not "No Response")

- **Scenario**: System job fails to run
  - **Expected**: Retry mechanism, alert system admin

- **Scenario**: Organizer extends deadline after it passed
  - **Expected**: Revert "No Response" back to "Pending" for those who can still respond

- **Scenario**: Guest responds 1 minute after deadline
  - **Expected**: Status = "Late Response", allow submission

- **Scenario**: Multiple events have same deadline time
  - **Expected**: Process all events in batch efficiently

#### Technical Notes
- Use scheduled task (cron job) running every minute or hour
- Check event deadlines in UTC, convert to event timezone
- Atomic transaction for bulk status updates
- Send single summary email per event (not per guest)
- Track timestamp of status change

#### Dependencies
- E3-01: Send invitations (deadline must be set)
- E3-05: Dashboard (to display updated statuses)

---

### Story E3-07: Dual-Scenario Planning Dashboard
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 5

**As an** organizer  
**I want to** see attendance numbers in two scenarios (confirmed vs. with buffer)  
**So that** I can plan for both minimum and potential maximum attendance

#### Acceptance Criteria
1. **Given** I'm viewing planning views (accommodation, food, costs)
   **When** guests have various statuses
   **Then** I see two calculations: "Confirmed" (Accepted + Late Response) and "With Buffer" (Confirmed + No Response)

2. **Given** I'm planning accommodation
   **When** I view bed needs
   **Then** I see: "28 beds needed (24 confirmed + 4 buffer)"

3. **Given** I'm planning meals
   **When** I view meal counts
   **Then** I see: "30 meals needed (26 confirmed + 4 buffer)"

4. **Given** I'm viewing costs
   **When** I check budget
   **Then** I see: "€450 confirmed / €530 with buffer"

#### Happy Path
1. Organizer opens "Planning Dashboard"
2. Dashboard shows dual-scenario view at top:
   - **Confirmed Attendance**: 24 people (Accepted + Late Response)
   - **With Buffer**: 28 people (Confirmed + No Response)
3. Each planning section shows both numbers:
   - **Accommodation**: "24-28 beds needed"
   - **Food**: "24-28 meals to order"
   - **Costs**: "€450-€530 estimated"
4. Visual distinction: Confirmed in green, buffer in yellow
   Both scenarios always visible simultaneously — no toggle exists
5. Export functionality includes both scenarios

#### Edge Cases
- **Scenario**: All guests have responded (no "No Response")
  - **Expected**: Both scenarios show same numbers, no buffer needed

- **Scenario**: Many guests haven't responded (buffer >> confirmed)
  - **Expected**: Highlight large gap, suggest follow-up reminders

- **Scenario**: Guest changes from "No Response" to "Declined"
  - **Expected**: Reduce buffer count, confirmed stays same

- **Scenario**: Guest changes from "Accepted" to "Declined"
  - **Expected**: Reduce both confirmed and total counts

- **Scenario**: Late response converts "No Response" to confirmed
  - **Expected**: Increase confirmed count, decrease buffer count

#### Technical Notes
- Real-time calculation based on current statuses
- Color scheme: Green (#4CAF50) for confirmed, Yellow (#FFC107) for buffer
- Provide tooltip explanations for each scenario

#### Dependencies
- E3-05: Attendance dashboard (status tracking)
- E4-01: Accommodation setup (for integration)
- E5-01: Meal planning (for integration)
- E6-01: Cost tracking (for integration)

---

### Story E3-08: Allow Late RSVP Without Penalties
**Status**: 🔴 Not Started  
**Priority**: Medium  
**Story Points**: 2

**As a** family member with NO_RESPONSE status  
**I want to** submit a late RSVP after the deadline  
**So that** I can confirm attendance and declare food contributions, even if I missed the deadline

#### Acceptance Criteria
1. **Given** I have NO_RESPONSE status (never submitted an RSVP before the deadline)
   **When** I access my invitation link within the late RSVP window
   **Then** I can submit a first-time, limited RSVP (attendance + food contributions only)

2. **Given** I submit RSVP after deadline
   **When** submission completes
   **Then** my status is marked as "Late Response"

3. **Given** I submitted late
   **When** organizer views my RSVP
   **Then** they see "Late Response" badge but all my details normally

4. **Given** I'm submitting a LATE_RESPONSE
   **When** I fill the form
   **Then** the catering menu section is not shown — only attendance (coming/not coming) and food contributions are available

#### Happy Path
1. Deadline was March 15th
2. Guest accesses invitation link on March 20th
3. System shows message: "The RSVP deadline has passed, but you can still respond!"
4. Guest fills limited RSVP form: attendance only (coming/not coming) + food contributions
   Note: catering menu selection is not available (locked at RSVP deadline)
5. Guest submits
6. System marks status as "Late Response"
7. Organizer receives notification: "Guest X submitted late RSVP"
8. Guest receives confirmation email
9. Guest is included in "confirmed" count for planning

#### Edge Cases
- **Scenario**: Guest already submitted RSVP before deadline (ACCEPTED or DECLINED) and tries to change it after the deadline
  - **Expected**: Form is locked — cannot be changed post-deadline; no override exists

- **Scenario**: Guest with NO_RESPONSE tries to submit after the late RSVP window closes
  - **Expected**: Form disabled; guest sees a message that the late submission window has closed

- **Scenario**: Very late response (event is tomorrow)
  - **Expected**: Accept but show urgent notice to guest and organizer

- **Scenario**: Response after event has ended
  - **Expected**: Allow submission for records, mark specially in system

- **Scenario**: Organizer has closed RSVPs manually
  - **Expected**: Respect organizer's setting, show "RSVPs closed" message

#### Technical Notes
- Never disable invitation links after deadline
- Track "late" flag in database separately from status
- Include in all planning calculations like regular "Accepted"
- Organizer can set hard cutoff date (optional)

#### Dependencies
- E3-02: RSVP submission
- E3-06: Post-deadline status changes

---

### Story E3-09: Track RSVP History and Changes
**Status**: 🔴 Not Started  
**Priority**: Low  
**Story Points**: 3

**As an** organizer  
**I want to** see the history of RSVP changes  
**So that** I can understand guest behavior and plan better

#### Acceptance Criteria
1. **Given** a guest changes their RSVP
   **When** I view their details
   **Then** I see complete history with timestamps

2. **Given** a guest changed from Accepted to Declined
   **When** this occurs
   **Then** I receive notification of the change

3. **Given** I'm reviewing RSVP history
   **When** I view the audit log
   **Then** I see what changed, when, and any comments

#### Happy Path
1. Guest initially accepts on Feb 15
2. Guest changes to declined on March 1
3. Guest changes back to accepted on March 10
4. Organizer views guest details
5. History section shows:
   - March 10: Changed to "Accepted" (2 adults, 1 child)
   - March 1: Changed to "Declined" - Comment: "Family emergency"
   - Feb 15: Initial response "Accepted" (2 adults, 1 child)
6. Each entry shows timestamp and what changed

#### Edge Cases
- **Scenario**: Guest makes multiple changes same day
  - **Expected**: Show all changes chronologically

- **Scenario**: Guest changes only small detail (e.g., meal selection)
  - **Expected**: Track granular changes, show diffs

- **Scenario**: Large event with 100+ guests changing responses
  - **Expected**: Paginate history, maintain performance

- **Scenario**: Export attendance data with history
  - **Expected**: Include most recent status or optionally full history

#### Technical Notes
- Create audit table for RSVP changes
- Store JSON diff of changes
- Trigger notifications on specific changes (Accepted→Declined)
- Allow filtering history by type of change

#### Dependencies
- E3-02: RSVP submission

---

### Story E3-10: Response Rate Analytics
**Status**: 🔴 Not Started  
**Priority**: Low  
**Story Points**: 2

**As an** organizer  
**I want to** see response rate trends over time  
**So that** I can measure effectiveness of reminders

#### Acceptance Criteria
1. **Given** invitations have been sent
   **When** I view analytics dashboard
   **Then** I see response rate percentage over time

2. **Given** reminders have been sent
   **When** I check analytics
   **Then** I see response spikes after each reminder

3. **Given** deadline is approaching
   **When** I view projections
   **Then** system estimates final response rate

#### Happy Path
1. Organizer opens "Analytics" tab
2. Graph shows response rate over time:
   - Day 1 (invitations sent): 0%
   - Day 3: 25% responded
   - Day 7 (first reminder): spike to 45%
   - Day 14 (second reminder): spike to 68%
   - Day 21 (final reminder): 85%
   - Deadline: 90% final response rate
3. Metrics shown:
   - Average response time: 4.5 days
   - Response rate after each reminder
   - Comparison to previous events
4. Insights: "Reminders increased responses by 40%"

#### Edge Cases
- **Scenario**: First event (no historical data)
  - **Expected**: Show current event only, no comparisons

- **Scenario**: All guests respond immediately
  - **Expected**: Show 100% early, congratulate organizer

- **Scenario**: Very poor response rate
  - **Expected**: Suggest actions (more reminders, check contact info)

#### Technical Notes
- Store daily snapshots of response counts
- Calculate metrics: avg response time, effectiveness per reminder
- Compare to previous events for insights
- Use charts library for visualizations

#### Dependencies
- E3-05: Attendance dashboard
- E3-03: Automatic reminders
- E3-04: Manual reminders

---

### Story E3-11: Guest RSVP Status Follows Host
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 3

**As the** system  
**I want to** propagate family member RSVP status changes to their linked guests  
**So that** guest statuses remain consistent with their host's availability

#### Acceptance Criteria
1. **Given** a family member changes status to DECLINED
   **When** the change is saved
   **Then** all linked guests are automatically set to DECLINED (no guest action required)

2. **Given** a family member who had DECLINED re-accepts (changes back to PENDING/ACCEPTED)
   **When** the change is saved
   **Then** all linked guests are reset to PENDING — their previous status is NOT restored

3. **Given** a guest is in Direct mode (has their own account)
   **When** their host re-accepts and they are reset to PENDING
   **Then** the system sends them a notification asking them to re-submit their RSVP

4. **Given** a guest is in Proxy mode (no account, host manages their RSVP)
   **When** their host re-accepts and the guest is reset to PENDING
   **Then** the host family member is notified to re-submit the guest RSVP on their behalf

#### Happy Path
1. Family member Pierre (ACCEPTED) changes status to DECLINED
2. System automatically sets all Pierre's guests to DECLINED
3. Guests are notified of their status change
4. Pierre later re-accepts
5. All Pierre's guests are reset to PENDING (not restored to previous ACCEPTED)
6. Direct mode guests: receive notification "Your host re-accepted. Please re-submit your RSVP."
7. Pierre receives task: "Re-submit RSVP for your proxy guests"

#### Edge Cases
- **Scenario**: Host declines when guest has already submitted their own RSVP (Direct mode)
  - **Expected**: Guest is forced to DECLINED regardless; they will need to re-submit if host re-accepts

- **Scenario**: Host changes status multiple times (Accepted → Declined → Accepted → Declined)
  - **Expected**: Each change triggers full propagation; guests always reflect host's current state

- **Scenario**: Guest is in the middle of filling their RSVP form when host declines
  - **Expected**: Form submission blocked; guest sees "Your host has declined attendance"

#### Dependencies
- E3-02: RSVP submission
- E1-04: Guest management (Direct/Proxy modes)

---

## Epic Summary

**Total Stories**: 11  
**Total Story Points**: 39  
**Estimated Duration**: 6-8 sprints (2 weeks each)

### Priority Breakdown
- **High Priority**: 8 stories (E3-01, E3-02, E3-03, E3-05, E3-06, E3-07, E3-11)
- **Medium Priority**: 2 stories (E3-04, E3-08)
- **Low Priority**: 1 story (E3-09, E3-10)

### Development Order (Recommended)
1. E3-01: Send invitations (foundation)
2. E3-02: Guest RSVP submission (core functionality)
3. E3-05: Attendance dashboard (visibility)
4. E3-03: Automatic reminders (engagement)
5. E3-06: Post-deadline status change (deadline handling)
6. E3-04: Manual reminders (organizer control)
7. E3-08: Late RSVP (flexibility)
8. E3-07: Dual-scenario planning (advanced planning)
9. E3-09: RSVP history (audit)
10. E3-10: Analytics (insights)
11. E3-11: Guest status propagation (after E3-02)

### Testing Strategy
- Unit tests for status transitions
- Integration tests for reminder system
- E2E tests for complete RSVP flow
- Load tests for bulk invitations
- Email/SMS delivery tests
