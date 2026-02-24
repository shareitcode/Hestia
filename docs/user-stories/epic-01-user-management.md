# Epic 1: User Management

**Epic Owner**: Organizer  
**Status**: 🔴 Not Started  
**Priority**: HIGH (Foundation)

## Epic Description
Complete user lifecycle management covering Family Member registration and authentication, profile maintenance (including dietary restrictions and notification preferences), Organizer role assignment, and Guest management in both Direct and Proxy modes. This epic establishes the identity and access foundation upon which all other epics depend.

## Epic Goals
- Allow Family Members to register, log in, and maintain their profiles
- Ensure dietary restrictions are confirmed per event, never silently carried over
- Allow Family Members to opt out of automated reminders while preserving Organizer urgent-override capability
- Enable Organizer role assignment with multi-organizer support per event
- Allow Family Members to add Guests in Direct mode (guest submits own RSVP) or Proxy mode (host submits on guest's behalf)
- Allow conversion of a Proxy Guest to Direct mode with RSVP data preserved

---

## User Stories

### Story E1-01: User Registration and Login
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 5

**As a** family member  
**I want to** register an account and log in  
**So that** I can access the Cousinade, manage my profile, and respond to event invitations

#### Acceptance Criteria
1. **Given** I am a new user visiting the registration page  
   **When** I provide a valid email address, a password meeting the security requirements, my first name, last name, and birth date  
   **Then** my account is created with PENDING status and a verification email is sent

2. **Given** I have received the verification email  
   **When** I click the verification link  
   **Then** my account status changes to ACTIVE and I am redirected to my profile

3. **Given** I choose social login (Google, Facebook, or Apple)  
   **When** I authenticate with the chosen provider  
   **Then** an account is created or linked automatically, email is marked as verified, and I am logged in

4. **Given** I have an ACTIVE account  
   **When** I log in with valid email and password  
   **Then** I am authenticated and redirected to the home page

5. **Given** I attempt to register with an email that already exists  
   **When** I submit the form  
   **Then** the system shows an error and does not create a duplicate account

#### Happy Path
1. Family Member navigates to registration page
2. Family Member fills in: first name, last name, email, password, birth date
3. Family Member optionally adds: phone number, photo, dietary restrictions, relationship to family
4. System validates all fields (email format, password strength, name format)
5. System creates account with PENDING status and sends verification email
6. Family Member clicks verification link in email
7. Account status changes to ACTIVE
8. Family Member is redirected to profile completion page
9. Family Member can now log in and access the Cousinade

#### Edge Cases
- **Scenario**: Email address already registered  
  - **Expected**: Show "Email already in use" error; suggest logging in or using a different email

- **Scenario**: Password does not meet requirements (min 8 chars, uppercase, lowercase, number, special character)  
  - **Expected**: Show specific password requirement errors before allowing submission

- **Scenario**: Family Member under 13 years old (based on birth date)  
  - **Expected**: System flags account for parental consent; account remains PENDING until consent is recorded

- **Scenario**: Verification email link expires (after 24 hours)  
  - **Expected**: Show expiry message; allow Family Member to request a new verification email

- **Scenario**: Social login provider returns an email already registered via email/password  
  - **Expected**: Prompt Family Member to link the social provider to the existing account

- **Scenario**: Family Member registers but never verifies email  
  - **Expected**: Account stays PENDING; reminders to verify can be sent; invitation access may be limited

#### Technical Notes
- Passwords hashed with bcrypt (cost factor 12+) or Argon2id; never stored in plain text
- JWT tokens: 1-hour expiration; refresh tokens: 30-day expiration
- Email verification tokens: 32+ bytes, expire after 24 hours
- Rate limiting: 5 login attempts per 15 minutes per IP
- Social auth providers: Google OAuth, Facebook OAuth, Apple Sign In (AuthProvider enum)
- Default role on registration: FAMILY_MEMBER

#### Dependencies
- None (foundational story)

---

### Story E1-02: User Profile Management
**Status**: 🔴 Not Started  
**Priority**: Medium  
**Story Points**: 3

**As a** family member  
**I want to** update my profile, dietary restrictions, and notification preferences  
**So that** the Organizer has accurate information for planning and I control how I am contacted

#### Acceptance Criteria
1. **Given** I am logged in  
   **When** I navigate to my profile settings  
   **Then** I see all editable fields: name, phone, birth date, photo, dietary restrictions, allergens, accessibility needs, relationship to family, and notification preferences

2. **Given** I update my dietary restrictions on my profile  
   **When** I save the changes  
   **Then** my profile-level restrictions are stored; they will pre-fill the RSVP form for future events but will not be silently applied — I must explicitly confirm or update them per event before submitting

3. **Given** I open the RSVP form for a new event  
   **When** the form loads  
   **Then** the dietary restrictions and allergens fields are pre-populated from my profile, with a visible notice prompting me to review and confirm (or update) before submitting

4. **Given** I opt out of automated reminders by setting `notificationPreferences.email.reminders = false`  
   **When** the system sends scheduled reminders for an event  
   **Then** I do not receive them, unless the Organizer has marked the reminder as urgent, in which case I receive it regardless of my opt-out

5. **Given** I save changes to my notification preferences  
   **When** the save completes  
   **Then** the updated preferences are applied immediately to future notifications

#### Happy Path
1. Family Member navigates to "My Profile"
2. Profile page displays all current information
3. Family Member updates phone number, adds a profile photo
4. Family Member updates dietary restrictions (e.g., adds "gluten-free")
5. Family Member navigates to "Notification Preferences"
6. Family Member disables automated reminders by toggling the reminder opt-out
7. Family Member saves all changes
8. System displays confirmation: "Profile updated"
9. On next RSVP form open, dietary restrictions section shows pre-filled values with a notice: "These are pre-filled from your profile. Please confirm or update before submitting."

#### Edge Cases
- **Scenario**: Family Member clears all dietary restrictions on their profile  
  - **Expected**: RSVP forms for future events show empty pre-fill; the field is not hidden

- **Scenario**: Family Member opts out of reminders but Organizer sends an urgent reminder  
  - **Expected**: Family Member receives the urgent reminder; their preference is not permanently changed; they are still opted out of non-urgent reminders

- **Scenario**: Family Member tries to save an invalid phone number  
  - **Expected**: Validation error shown (E.164 format required: +33612345678); save blocked until corrected

- **Scenario**: Family Member uploads a profile photo exceeding 2MB  
  - **Expected**: System rejects the file, shows size limit message, allows re-upload

- **Scenario**: Family Member changes email address  
  - **Expected**: New email requires re-verification before becoming active; old email remains active until new one is verified

#### Technical Notes
- Dietary restrictions and allergens pre-fill behaviour governed by BR-U-008
- Reminder opt-out stored in `notificationPreferences` JSON field on user profile (BR-U-009)
- Organizer urgent override is a one-time send override; it does not modify the user's stored preferences
- Profile image: max 2MB, 400×400px recommended, supported formats: jpg, png, webp
- Profile completeness score recalculated on each update

#### Dependencies
- E1-01: User registration and login

---

### Story E1-03: Organizer Role Assignment
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 2

**As a** system administrator or existing organizer  
**I want to** assign the ORGANIZER role to a Family Member  
**So that** they can create and manage Cousinade events, send invitations, and access planning dashboards

#### Acceptance Criteria
1. **Given** I have ORGANIZER or ADMIN privileges  
   **When** I select a Family Member and assign them the ORGANIZER role  
   **Then** their role is updated and they immediately gain access to organizer features

2. **Given** a Family Member has been assigned the ORGANIZER role  
   **When** they log in  
   **Then** they see the organizer dashboard, event management tools, and full attendee dashboards

3. **Given** an event requires co-organizers  
   **When** multiple Family Members are assigned the ORGANIZER role  
   **Then** all of them can manage the event simultaneously, with changes visible in real-time

4. **Given** an ORGANIZER role is revoked from a Family Member  
   **When** the revocation is saved  
   **Then** the Family Member immediately loses organizer access and their role reverts to FAMILY_MEMBER

#### Happy Path
1. System administrator or existing Organizer opens the "User Management" section
2. Administrator searches for a Family Member by name or email
3. Administrator selects "Assign Organizer Role"
4. System updates the user's role from FAMILY_MEMBER to ORGANIZER
5. System emits `UserRoleChanged` event
6. Family Member receives notification: "You have been granted Organizer access"
7. On next login (or immediately if active session refreshes), the Organizer menu appears
8. Organizer can now create events, send invitations, and view planning dashboards

#### Edge Cases
- **Scenario**: Role is assigned to a user whose account is PENDING (email not verified)  
  - **Expected**: Role can be assigned, but organizer features remain inaccessible until account is ACTIVE

- **Scenario**: Role is assigned to a SUSPENDED account  
  - **Expected**: System prevents role assignment; shows "Account suspended" error

- **Scenario**: An Organizer tries to revoke their own Organizer role and they are the last Organizer for an event  
  - **Expected**: System warns: "You are the only organizer for active events. Assign another organizer first."

- **Scenario**: Multiple Organizers edit event settings simultaneously  
  - **Expected**: Last-write-wins with optimistic locking; conflict shown if stale data is detected

#### Technical Notes
- Role assignment emits `UserRoleChanged` domain event
- Permissions cache invalidated immediately on role change (TTL: 5 minutes otherwise)
- Multiple organizers per event supported via co_organizers join table
- Role changes are logged for audit purposes

#### Dependencies
- E1-01: User registration and login

---

### Story E1-04: Add Guest in Direct Mode
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 5

**As a** family member  
**I want to** invite a Guest by providing their email address  
**So that** the system sends them a direct invitation and they can manage their own RSVP

#### Acceptance Criteria
1. **Given** my RSVP status is ACCEPTED or LATE_RESPONSE  
   **When** I provide a Guest's first name, last name, and email address  
   **Then** a Guest record is created in DIRECT mode and the system sends an invitation email to the Guest

2. **Given** a Direct mode Guest invitation has been sent  
   **When** the Guest receives the email and clicks the link  
   **Then** they are prompted to register or log in, after which they can submit their own RSVP

3. **Given** a Direct mode Guest invitation has been sent  
   **When** the Guest submits their RSVP  
   **Then** the Guest's RSVP is recorded under their own account and I can no longer modify it

4. **Given** a Direct mode Guest has been added  
   **When** I view my guest list  
   **Then** I see the Guest's name, status (PENDING / ACCEPTED / DECLINED), and the note "Managing their own RSVP"

5. **Given** a Direct mode Guest was added on any date before the event RSVP deadline  
   **When** the Guest views their invitation  
   **Then** the RSVP deadline shown is the event's global deadline — no new countdown starts from the invitation date

6. **Given** no arrival/departure dates are specified for the Guest  
   **When** the Guest record is created  
   **Then** the Guest's dates default to my (the host's) arrival and departure dates (`datesOverride = false`)

#### Happy Path
1. Family Member (ACCEPTED) opens "My Guests" section
2. Family Member clicks "Add Guest"
3. Family Member selects "Direct (Guest has email)" mode
4. Family Member enters: first name, last name, email address, optionally birth date
5. System validates email format and confirms it does not belong to an existing user already invited
6. System creates Guest record: `invitationMode = DIRECT`, `status = PENDING`, `datesOverride = false`
7. System sends invitation email to Guest: event details, deadline (same as event deadline), RSVP link
8. Family Member sees Guest in their guest list with status PENDING
9. Guest receives email, clicks link, registers or logs in
10. Guest fills in and submits their RSVP
11. Guest status changes to ACCEPTED; host is notified
12. Host can no longer edit Guest's RSVP (GuestRSVPTakenOver)

#### Edge Cases
- **Scenario**: Guest email belongs to an existing Family Member who is already invited  
  - **Expected**: System shows error: "This person is already invited as a Family Member"; prevent duplicate invitation

- **Scenario**: Family Member has reached the maximum guest limit (`invitation.maxGuests`)  
  - **Expected**: "Add Guest" is disabled with a message explaining the limit; no new Guests can be added

- **Scenario**: Family Member's RSVP status is PENDING, DECLINED, or NO_RESPONSE  
  - **Expected**: "Add Guest" is disabled; message shown: "You must have an accepted RSVP before adding Guests"

- **Scenario**: Guest deadline = event RSVP deadline, even if Guest is added the day before the deadline  
  - **Expected**: Guest invitation shows the event's global deadline, not a new personal countdown; system never calculates a separate deadline from invitation date

- **Scenario**: Family Member (host) changes their RSVP to DECLINED after Guest has already submitted their RSVP  
  - **Expected**: Guest status is propagated to DECLINED (GuestStatusPropagatedFromHost); if host later re-accepts, Guest is reset to PENDING and notified to re-submit (GuestResetToPending / GuestNotifiedToResubmit)

- **Scenario**: Guest invitation email bounces or delivery fails  
  - **Expected**: System logs the failure; host is notified; host can update the email address and retry

- **Scenario**: Guest does not respond before the RSVP deadline  
  - **Expected**: Guest status automatically changes to NO_RESPONSE (same deadline rules as Family Members)

#### Technical Notes
- Guest RSVP deadline enforced from `event.rsvpDeadline`; no separate deadline field per Guest (BR-G-002)
- After GuestRSVPTakenOver, host write access to Guest RSVP is revoked (BR-G-007)
- Guest arrival/departure defaults to host's dates (`datesOverride = false`) per BR-G-005
- Host must be in ACCEPTED or LATE_RESPONSE status to add Guests (BR-G-003)
- Late RSVP window applies to Direct Guests on the same terms as Family Members

#### Dependencies
- E1-01: User registration and login
- E2-01: Event creation (event and RSVP deadline must exist)

---

### Story E1-05: Add Guest in Proxy Mode
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 3

**As a** family member  
**I want to** add a Guest without an email address and submit their RSVP on their behalf  
**So that** people who don't use email (e.g., young children or elderly relatives) can be counted in the Cousinade

#### Acceptance Criteria
1. **Given** my RSVP status is ACCEPTED or LATE_RESPONSE  
   **When** I provide a Guest's first name and last name (no email)  
   **Then** a Guest record is created in PROXY mode; no invitation is sent to the Guest

2. **Given** a Proxy Guest has been created  
   **When** I submit the RSVP on the Guest's behalf  
   **Then** the Guest's status changes to ACCEPTED and the RSVP is recorded under my account

3. **Given** a Proxy Guest exists  
   **When** I provide an email address for that Guest to convert them to Direct mode  
   **Then** the Guest record is updated to DIRECT mode, an invitation email is sent, and the existing RSVP data is preserved (GuestModeConverted)

4. **Given** a Proxy Guest has been converted to Direct mode  
   **When** the Guest submits their own RSVP via the invitation link  
   **Then** they take ownership of their RSVP (GuestRSVPTakenOver); I can no longer modify it

5. **Given** a Proxy Guest was added on any date before the event RSVP deadline  
   **When** I view or submit their RSVP  
   **Then** the RSVP deadline shown is the event's global deadline — no new countdown starts from the date I added the Guest

#### Happy Path
1. Family Member (ACCEPTED) opens "My Guests" section
2. Family Member clicks "Add Guest"
3. Family Member selects "Proxy (I will RSVP for them)" mode
4. Family Member enters: first name, last name, optionally birth date and dietary restrictions
5. System creates Guest record: `invitationMode = PROXY`, `email = null`, `status = PENDING`, `datesOverride = false`
6. No invitation email is sent
7. Family Member opens the Guest in their guest list and clicks "Submit RSVP for Guest"
8. Family Member fills in: attendance, dietary details, meal preferences
9. System records the RSVP; Guest status changes to ACCEPTED

**Conversion to Direct mode:**
10. Family Member clicks "Convert to Direct" on the Proxy Guest
11. Family Member enters Guest's email address
12. System updates `invitationMode = DIRECT`, preserves all existing RSVP data (RSVP data is NOT reset or lost)
13. System sends invitation email to Guest
14. Guest receives email, registers or logs in, and takes ownership of their RSVP

#### Edge Cases
- **Scenario**: Family Member tries to add a Proxy Guest when they have reached the guest limit  
  - **Expected**: "Add Guest" is disabled; message explains the limit (same rule as Direct mode, BR-G-001)

- **Scenario**: Family Member's RSVP status is PENDING, DECLINED, or NO_RESPONSE  
  - **Expected**: "Add Guest" is disabled (same rule as Direct mode, BR-G-003)

- **Scenario**: PROXY→DIRECT conversion: existing RSVP data (attendance, dietary, meals) must be preserved  
  - **Expected**: After conversion, Guest's RSVP data is unchanged; Guest does not need to re-confirm unless they choose to update; GuestModeConverted event emitted with `existingRsvpDataPreserved = true`

- **Scenario**: Host submits Proxy RSVP after the event RSVP deadline  
  - **Expected**: RSVP is accepted as a late response (LATE_RESPONSE) following the same rules as Family Members; Guest deadline = event deadline (BR-G-002)

- **Scenario**: Host tries to edit Proxy RSVP after converting Guest to Direct mode and Guest has taken over  
  - **Expected**: Edit is blocked; message shown: "This Guest now manages their own RSVP"

- **Scenario**: Host declines after having submitted a Proxy RSVP on behalf of a Guest  
  - **Expected**: Guest status propagated to DECLINED; if host re-accepts, Guest is reset to PENDING and host must re-submit the Proxy RSVP

#### Technical Notes
- PROXY mode: `email = null` enforced by database constraint; no invitation email sent (BR-G-006)
- DIRECT mode: `email IS NOT NULL` enforced; invitation email triggered on mode creation or conversion
- Conversion emits `GuestModeConverted` domain event; RSVP data must not be cleared during conversion
- After `GuestRSVPTakenOver`, host write access is revoked permanently for this Guest record (BR-G-007)
- Guest RSVP deadline = `event.rsvpDeadline` regardless of when Guest was added (BR-G-002)

#### Dependencies
- E1-01: User registration and login
- E2-01: Event creation (event and RSVP deadline must exist)

---

### Story E1-06: View and Manage My Guests
**Status**: 🔴 Not Started  
**Priority**: Medium  
**Story Points**: 3

**As a** family member  
**I want to** view all Guests I have added and manage their details  
**So that** I can keep my guest list accurate and convert Proxy Guests to Direct mode when needed

#### Acceptance Criteria
1. **Given** I have added one or more Guests  
   **When** I navigate to "My Guests"  
   **Then** I see a list of all my Guests with: name, invitation mode (Direct / Proxy), current RSVP status, and available actions

2. **Given** I am viewing a Proxy Guest  
   **When** I open the Guest's details  
   **Then** I can edit their name, birth date, dietary restrictions, and RSVP details, and I see a "Convert to Direct" action

3. **Given** I am viewing a Direct Guest who has taken over their RSVP  
   **When** I open the Guest's details  
   **Then** I see their RSVP status in read-only mode; I cannot modify their RSVP details

4. **Given** I click "Remove Guest" on any of my Guests before the event starts  
   **When** I confirm the removal  
   **Then** the Guest is removed from the event; if in Direct mode, they are notified of the removal

5. **Given** I view the guest list  
   **When** the list is loaded  
   **Then** I can see at a glance how many of my guest slots have been used vs. the maximum allowed

#### Happy Path
1. Family Member navigates to "My Guests"
2. Page shows list of all added Guests with columns: Name, Mode, Status, Actions
3. Family Member clicks on a Proxy Guest
4. Family Member edits dietary restrictions and saves
5. Family Member clicks "Convert to Direct" and enters an email address
6. System converts Guest to DIRECT mode, sends invitation, confirms: "Invitation sent to [email]"
7. Guest list refreshes; converted Guest now shows Mode = "Direct" and Status = "Pending"
8. Family Member clicks "Remove Guest" on another Guest
9. System asks for confirmation: "Remove [Name] from the event?"
10. Family Member confirms; Guest is removed and no longer counted in planning

#### Edge Cases
- **Scenario**: Family Member has no Guests  
  - **Expected**: Show empty state with "Add your first Guest" prompt

- **Scenario**: Family Member tries to remove a Guest after the event has started  
  - **Expected**: Remove action is disabled; message: "Guests cannot be removed after the event has started" (BR-G-008)

- **Scenario**: Direct Guest is in PENDING status (has not yet taken over their RSVP)  
  - **Expected**: Host can still view and edit the Guest's details; "Convert to Direct" is not shown (already Direct)

- **Scenario**: Family Member's host RSVP status changes to DECLINED while viewing the guest list  
  - **Expected**: All Guests shown with status DECLINED; edit actions disabled until host re-accepts

- **Scenario**: Guest list contains a mix of Direct and Proxy Guests  
  - **Expected**: Mode badge clearly differentiates them; actions contextually shown (Proxy: Edit + Convert; Direct-taken-over: Read-only)

#### Technical Notes
- Guest slot usage display: `X of Y guests used` where Y = `invitation.maxGuests`
- Removal triggers `GuestRemovedFromEvent` domain event; Direct Guests receive email notification of removal
- Post-removal, Guest no longer appears in attendance dashboard or planning calculations
- Sorting defaults: by status (Pending first), then alphabetical by last name

#### Dependencies
- E1-01: User registration and login
- E1-04: Add Guest in Direct mode
- E1-05: Add Guest in Proxy mode

---

## Epic Summary

**Total Stories**: 6  
**Total Story Points**: 21  
**Estimated Duration**: 3-4 sprints (2 weeks each)

### Priority Breakdown
- **High Priority**: 4 stories (E1-01, E1-03, E1-04, E1-05)
- **Medium Priority**: 2 stories (E1-02, E1-06)
- **Low Priority**: 0 stories

### Development Order (Recommended)
1. E1-01: User registration and login (foundation for all other stories)
2. E1-03: Organizer role assignment (needed to create events for guest testing)
3. E1-02: User profile management (dietary restrictions + notification preferences)
4. E1-05: Add Guest in Proxy mode (simpler flow, no email sending)
5. E1-04: Add Guest in Direct mode (requires email invitation infrastructure)
6. E1-06: View and manage my guests (builds on E1-04 and E1-05)

### Testing Strategy
- Unit tests for role transitions and permission checks
- Unit tests for dietary restriction pre-fill logic (confirm required, no silent carry-over)
- Integration tests for social login providers (Google, Facebook, Apple)
- Integration tests for PROXY→DIRECT guest conversion (RSVP data preservation)
- Integration tests for reminder opt-out and urgent override behaviour
- E2E tests for complete registration → email verification → profile setup flow
- E2E tests for guest invitation (Direct) and proxy RSVP submission (Proxy)
- Security tests for password hashing, rate limiting, and JWT expiry
