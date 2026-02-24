# Event Storming Workshop - Hestia Domain
## Workshop Overview

**Date**: 2026-02-20  
**Objective**: Map the Hestia domain to identify domain events, commands, aggregates, policies, and hot spots  
**Method**: Event Storming (Alberto Brandolini)  
**Focus**: Family Reunion (Cousinade) Management System

---

## 1. Domain Events (Orange Stickies) 🟧
*Events are facts that happened in the past tense*

### Event Management Context
- **EventCreated** - An organizer created a new cousinade event
- **EventDetailsUpdated** - Event information was modified
- **EventPublished** - Event was made visible to family members
- **EventCancelled** - Event was cancelled
- **EventArchived** - Event was moved to history after completion

### Invitation Context
- **InvitationsSent** - Invitations were sent to family members
- **InvitationOpened** - A family member opened their invitation link
- **ReminderScheduleConfigured** - Organizer set up automatic reminder schedule
- **ReminderSent** - An automatic or manual reminder was sent
- **ReminderDelivered** - Email/SMS was confirmed delivered
- **ReminderFailed** - Reminder delivery failed
- **RSVPDeadlineSet** - Organizer defined the RSVP deadline
- **RSVPDeadlineApproaching** - Deadline is within X days
- **RSVPDeadlinePassed** - Deadline has expired

### RSVP Context
- **RSVPSubmitted** - A family member submitted their RSVP response
- **RSVPAccepted** - Family member confirmed attendance
- **RSVPDeclined** - Family member declined invitation
- **RSVPUpdated** - Family member changed their response
- **RSVPLateResponseReceived** - Response received after deadline
- **RSVPMarkedAsNoResponse** - Guest moved to "No Response" status after deadline
- **ArrivalDateSpecified** - Arrival date/time was provided
- **DepartureDateSpecified** - Departure date/time was provided
- **DietaryRestrictionsProvided** - Special dietary needs were specified
- **SpecialRequirementsNoted** - Accessibility or other special needs noted

### Guest Management Context
- **GuestInvitationInitiated** - Family member started inviting a guest
- **GuestAddedViaEmail** - Family member provided guest email (Direct mode)
- **GuestAddedViaProxy** - Family member added guest without email (Proxy mode)
- **GuestDirectInvitationSent** - System sent email invitation to guest
- **GuestInvitationAccepted** - Guest accepted invitation via email link
- **GuestRSVPSubmitted** - Guest submitted their own RSVP (Direct mode)
- **GuestProxyRSVPSubmitted** - Family member submitted RSVP for guest (Proxy mode)
- **GuestDietaryRestrictionsProvided** - Guest provided dietary needs
- **GuestDatesInheritedFromHost** - Guest dates automatically set to match family member
- **GuestDatesOverridden** - Guest arrival/departure dates manually changed
- **GuestStatusChanged** - Guest RSVP status changed (PENDING→ACCEPTED/DECLINED/etc.)
- **GuestStatusPropagatedFromHost** - Guest status changed because host family member status changed
- **GuestResetToPending** - Guest status reset to PENDING after host re-accepted (does not restore previous status)
- **GuestNotifiedToResubmit** - Direct mode guest received notification to re-submit their RSVP after host re-accepted
- **GuestModeConverted** - Guest converted from Proxy to Direct mode (email added, existing RSVP preserved)
- **GuestRSVPTakenOver** - Guest took over management of their own RSVP after mode conversion (no re-confirmation needed)
- **GuestRemovedFromEvent** - Guest was removed by family member
- **HostDatesChanged** - Family member dates changed (may affect guest dates)

### Accommodation Context
- **HouseAdded** - A house was added to available accommodations
- **RoomConfigured** - A room with beds was set up in a house
- **BedReserved** - A bed was reserved/booked
- **BedAssigned** - Organizer assigned a guest to a bed
- **BedReleased** - Bed booking was cancelled
- **NightStaySpecified** - Guest indicated which nights they're staying
- **AccommodationCapacityReached** - A house/room is fully booked
- **OverflowAlertTriggered** - More guests than available beds
- **HostNotifiedOfBooking** - House host and organizer were notified of a new bed booking (in-app + email, full details)
- **HostNotifiedOfCancellation** - House host and organizer were notified of a bed booking cancellation (in-app + email, full details)

### Meal Planning Context
- **MealScheduleCreated** - Organizer defined meal schedule
- **MealAdded** - A meal event was added (e.g., Saturday Dinner)
- **CateringMenuCreated** - Organizer set up catering options
- **MenuItemAdded** - A catering item was added to menu
- **GuestVotedForMenuItem** - Guest voted for a menu item
- **GuestSelectedNoneOption** - Guest indicated dissatisfaction with options
- **GuestContributionDeclared** - Guest declared what they're bringing
- **ContributionConfirmed** - Guest confirmed they will bring item
- **ContributionCancelled** - Guest can no longer bring item
- **QuantityCalculated** - System calculated food quantities needed
- **DuplicateContributionDetected** - Multiple guests bringing same item
- **ShoppingListGenerated** - System generated catering order list
- **CateringOrderPlaced** - Organizer placed order with caterer

### Cost Management Context
- **ExpenseAdded** - An expense was recorded
- **ExpenseUpdated** - Expense details were modified
- **ReceiptAttached** - Receipt/proof was uploaded
- **AlcoholExpenseSeparated** - Alcohol costs isolated from food costs in an expense
- **DrinkingPreferenceDeclared** - Adult attendee declared whether they drink alcohol
- **AgeTierConfigured** - Organizer set free-age threshold, child-age threshold, and child cost percentage
- **CostSplitCalculated** - Per-person costs were calculated (food + alcohol split separately, age tiers applied)
- **AlcoholCostAllocated** - Alcohol cost distributed among adult drinkers only
- **PaymentReceived** - Someone paid their share
- **PaymentReminded** - Payment reminder was sent
- **BudgetExceeded** - Total expenses exceeded budget

### User Management Context
- **UserRegistered** - New user created an account
- **UserProfileUpdated** - User modified their profile
- **UserRoleAssigned** - User was given organizer role
- **UserNotificationPreferencesSet** - User configured notifications

---

## 2. Commands (Blue Stickies) 🟦
*Actions that trigger domain events*

### Event Commands
- CreateEvent
- UpdateEventDetails
- PublishEvent
- CancelEvent
- ArchiveEvent

### Invitation Commands
- SendInvitations
- ConfigureReminderSchedule
- SendManualReminder
- SendBulkReminders
- SetRSVPDeadline
- ExtendRSVPDeadline

### RSVP Commands
- SubmitRSVP
- UpdateRSVP
- SpecifyArrivalDate
- SpecifyDepartureDate
- ProvideDietaryRestrictions
- MarkAsNoResponse (System)
- AcceptLateResponse

### Guest Management Commands
- InitiateGuestInvitation
- AddGuestViaEmail (Direct mode)
- AddGuestViaProxy (Proxy mode)
- SendGuestDirectInvitation
- SubmitGuestRSVP (by guest)
- SubmitGuestProxyRSVP (by family member)
- UpdateGuestRSVP
- ProvideGuestDietaryRestrictions
- OverrideGuestDates
- SyncGuestDatesWithHost
- RemoveGuest
- ConvertProxyToDirectMode

### Accommodation Commands
- AddHouse
- ConfigureRoom
- ReserveBed
- AssignBed
- ReleaseBed
- SpecifyNightStay
- SetRoomPriority
- NotifyHostAndOrganizerOfBooking
- NotifyHostAndOrganizerOfCancellation

### Meal Planning Commands
- CreateMealSchedule
- AddMeal
- CreateCateringMenu
- AddMenuItem
- VoteForMenuItem
- SelectNoneOption
- DeclareContribution
- ConfirmContribution
- CancelContribution
- CalculateQuantities
- GenerateShoppingList
- PlaceCateringOrder

### Cost Management Commands
- AddExpense
- SeparateAlcoholExpense
- UpdateExpense
- AttachReceipt
- DeclareDrinkingPreference
- CalculateCostSplit
- RecordPayment
- SendPaymentReminder

### User Commands
- RegisterUser
- UpdateUserProfile
- AssignOrganizerRole
- SetNotificationPreferences

---

## 3. Aggregates (Yellow Stickies) 🟨
*Business entities that enforce invariants and handle commands*

### Core Aggregates

#### 1. **Event** (Root)
- **Identity**: EventId
- **Enforces**:
  - Event dates are in the future when created
  - Event must be published before invitations sent
  - Cannot cancel event after it starts
- **Commands**: CreateEvent, UpdateEventDetails, PublishEvent, CancelEvent
- **Events**: EventCreated, EventDetailsUpdated, EventPublished, EventCancelled

#### 2. **Invitation**
- **Identity**: InvitationId
- **Enforces**:
  - Unique invitation per user per event
  - Deadline must be before event date
  - Cannot send reminders after event starts
  - Reminder schedule must be before deadline
- **Commands**: SendInvitations, ConfigureReminderSchedule, SendManualReminder, SetRSVPDeadline
- **Events**: InvitationsSent, ReminderScheduleConfigured, ReminderSent, RSVPDeadlineSet

#### 3. **RSVP**
- **Identity**: RSVPId
- **Enforces**:
  - Cannot accept and decline simultaneously
  - Arrival date must be before or on event start
  - Departure date must be after or on arrival
  - Status transitions: Pending → Accepted/Declined/NoResponse/LateResponse
  - Can update RSVP anytime but tracked differently after deadline
- **Commands**: SubmitRSVP, UpdateRSVP
- **Events**: RSVPSubmitted, RSVPAccepted, RSVPDeclined, RSVPUpdated

#### 3a. **Guest** (New Aggregate)
- **Identity**: GuestId
- **Enforces**:
  - Guest status/workflow is **linked to and follows host family member status/workflow**
    - Host DECLINED → guest automatically DECLINED
    - Host NO_RESPONSE → guest NO_RESPONSE
    - Host LATE_RESPONSE → guest deadline remains the original event deadline
    - Host re-accepts (after DECLINED) → guests reset to **PENDING** (do NOT revert to previous status)
      - Direct mode guest (email): notified to re-submit their RSVP
      - Proxy mode guest: family member must re-submit on their behalf
  - Guest deadline = event RSVP deadline (no new countdown from when guest was added)
  - Guest status uses same model as family member (PENDING/ACCEPTED/DECLINED/NO_RESPONSE/LATE_RESPONSE)
  - If Direct mode (email provided), guest manages their own RSVP
  - If Proxy mode (no email), family member manages guest RSVP
  - **Mixed modes allowed**: family member can have one guest in Direct and another in Proxy
  - **Mode switching (Proxy → Direct)**: existing RSVP data is preserved as-is, guest gains control without needing to re-confirm
  - **No guest count limit** per family member
  - Guest dates default to host family member dates unless overridden
  - Each guest provides their own dietary restrictions
- **Commands**: InitiateGuestInvitation, AddGuestViaEmail, AddGuestViaProxy, SubmitGuestRSVP, SubmitGuestProxyRSVP, RemoveGuest, ConvertProxyToDirectMode
- **Events**: GuestAddedViaEmail, GuestAddedViaProxy, GuestRSVPSubmitted, GuestProxyRSVPSubmitted, GuestDatesInheritedFromHost, GuestRemovedFromEvent, GuestModeConverted, GuestStatusLinkedToHost, GuestResetToPending, GuestNotifiedToResubmit

#### 4. **Accommodation**
  - Departure date must be after or on arrival
  - Status transitions: Pending → Accepted/Declined/NoResponse/LateResponse
  - Can update RSVP anytime but tracked differently after deadline
- **Commands**: SubmitRSVP, UpdateRSVP, AddGuestToRSVP
- **Events**: RSVPSubmitted, RSVPAccepted, RSVPDeclined, RSVPUpdated, GuestAdded

#### 4. **Accommodation**
- **Identity**: AccommodationId (HouseId)
- **Enforces**:
  - Cannot overbook beds (capacity constraint)
  - Bed can only be reserved by one guest per night
  - Guest must have accepted RSVP to book bed
  - Night stay dates must be within event dates
- **Commands**: AddHouse, ConfigureRoom, ReserveBed, AssignBed, ReleaseBed
- **Events**: HouseAdded, RoomConfigured, BedReserved, BedAssigned, BedReleased

#### 5. **Meal**
- **Identity**: MealId
- **Enforces**:
  - Meal time must be within event dates
  - Cannot vote on menu if RSVP declined
  - Contribution quantity must be positive
  - Cannot contribute same item twice
- **Commands**: AddMeal, AddMenuItem, VoteForMenuItem, DeclareContribution
- **Events**: MealAdded, MenuItemAdded, GuestVotedForMenuItem, GuestContributionDeclared

#### 6. **Expense**
- **Identity**: ExpenseId
- **Enforces**:
  - Amount must be positive
  - Total split must equal expense amount
  - Payer must be event participant
  - Payment amount cannot exceed owed amount
- **Commands**: AddExpense, CalculateCostSplit, RecordPayment
- **Events**: ExpenseAdded, CostSplitCalculated, PaymentReceived

#### 7. **User**
- **Identity**: UserId
- **Enforces**:
  - Unique email/phone
  - Valid contact information
  - Role permissions (Organizer vs. Guest)
- **Commands**: RegisterUser, UpdateUserProfile, AssignOrganizerRole
- **Events**: UserRegistered, UserProfileUpdated, UserRoleAssigned

---

## 4. Policies (Lilac Stickies) 🟪
*Rules that automatically trigger commands based on events*

### Automated Policies

1. **RSVP Deadline Policy**
   - **When**: RSVPDeadlinePassed
   - **Then**: MarkAsNoResponse (for all Pending RSVPs)

2. **Reminder Schedule Policy**
   - **When**: ReminderScheduleConfigured + Current Date matches schedule
   - **Then**: SendAutomaticReminder (to all Pending RSVPs)

3. **Organizer Alert Policy**
   - **When**: RSVPDeadlineApproaching
   - **Then**: NotifyOrganizerOfPendingCount

4. **Capacity Alert Policy**
   - **When**: BedReserved (and capacity reaches threshold)
   - **Then**: TriggerAccommodationCapacityAlert

16. **Bed Booking Notification Policy**
    - **When**: BedReserved (any booking mode: OPEN, ASSIGNED, HYBRID)
    - **Then**: NotifyHostAndOrganizerOfBooking
    - **Recipients**: house host (`houses.host_user_id`) + event organizer (`events.organizer_id`)
    - **Channels**: in-app notification + email
    - **Content**: full details — guest name, bed (room name + bed type), house name, nights booked

17. **Bed Cancellation Notification Policy**
    - **When**: BedReleased / BookingCancelled (any booking mode)
    - **Then**: NotifyHostAndOrganizerOfCancellation
    - **Recipients**: house host (`houses.host_user_id`) + event organizer (`events.organizer_id`)
    - **Channels**: in-app notification + email
    - **Content**: full details — guest name, bed (room name + bed type), house name, nights cancelled

5. **Duplicate Detection Policy**
   - **When**: GuestContributionDeclared
   - **Then**: CheckForDuplicateContributions (alert if found)

6. **Quantity Recalculation Policy**
   - **When**: RSVPSubmitted OR RSVPUpdated OR GuestContributionDeclared
   - **Then**: RecalculateFoodQuantities

7. **Late Response Notification Policy**
   - **When**: RSVPMarkedAsNoResponse
   - **Then**: SendInformationalNotification (to non-responsive guest)

8. **Guest Deadline Policy**
   - **When**: GuestAddedViaEmail OR GuestAddedViaProxy
   - **Then**: ApplyEventRSVPDeadlineToGuest (no new countdown)

9. **Guest Date Inheritance Policy**
   - **When**: GuestAddedViaEmail OR GuestAddedViaProxy
   - **Then**: InheritHostArrivalDepartureDates

10. **Host Date Change Sync Policy**
    - **When**: HostDatesChanged (family member updates arrival/departure)
    - **Then**: PromptToSyncGuestDates (if guest dates not overridden)

11. **Guest No Response Policy**
    - **When**: RSVPDeadlinePassed
    - **Then**: MarkGuestAsNoResponse (for all Pending guests, same as family members)

12. **Guest Status Linked To Host Policy**
    - **When**: HostRSVPStatusChanged (family member changes status)
    - **Then**: PropagateStatusChangeToAllLinkedGuests
    - **Examples**:
      - Host → DECLINED: all guests → DECLINED
      - Host → NO_RESPONSE: all guests → NO_RESPONSE
      - Host re-accepts (after DECLINED): all guests → PENDING (fresh start, previous status NOT restored)
        - Direct mode guests: NotifyGuestToResubmitRSVP
        - Proxy mode guests: family member must re-submit on their behalf

13. **Guest Mode Conversion Policy**
    - **When**: GuestModeConverted (Proxy → Direct)
    - **Then**: PreserveExistingRSVPData + SendGuestAccountInvitation
    - Existing RSVP stays as-is (no re-confirmation needed), guest gains control

14. **Cost and Meal Update on Guest Change Policy**
    - **When**: GuestRSVPSubmitted OR GuestStatusChanged OR GuestRemovedFromEvent
    - **Then**: RecalculateFoodQuantities + RecalculateCostSplit

8. **Cost Update Policy**
   - **When**: ExpenseAdded OR PaymentReceived
   - **Then**: RecalculateCostSplit

9. **Meal Attendance Policy**
   - **When**: ArrivalDateSpecified OR DepartureDateSpecified
   - **Then**: UpdateMealAttendanceCounts

10. **Budget Warning Policy**
    - **When**: ExpenseAdded (and total exceeds budget threshold)
    - **Then**: NotifyOrganizerOfBudgetStatus

15. **Alcohol Cost Isolation Policy**
    - **When**: AlcoholExpenseSeparated OR CostSplitCalculated
    - **Then**: AllocateAlcoholCostToDrinkersOnly (exclude non-drinkers entirely)
    - **Note**: Host family member bears alcohol costs for their drinking guests

---

## 5. Read Models / Views (Green Stickies) 🟩
*What users see - projections of domain events*

### Organizer Views
1. **Event Dashboard**
   - Event details and status
   - Quick stats (RSVPs, accommodation, costs)
   - Upcoming tasks/alerts

2. **RSVP Dashboard**
   - Response statistics (confirmed/buffer)
   - Status breakdown chart
   - Non-responsive list
   - Reminder history
   - Deadline countdown

3. **Accommodation Overview**
   - House occupancy map
   - Night-by-night view
   - Unassigned guests list
   - Capacity alerts

4. **Food Coordination Dashboard**
   - Meal-by-meal view
   - Catering vs. contributions
   - Quantity calculator (confirmed/buffer)
   - Dietary restrictions summary
   - Shopping list

5. **Financial Dashboard**
   - Total expenses
   - Cost per person (confirmed/buffer)
   - Payment status by person
   - Budget tracking

6. **Attendance Analytics**
   - Timeline of attendance (night-by-night)
   - Peak attendance identification
   - Meal attendance counts

### Guest Views
1. **Invitation Page**
   - Event details
   - RSVP form
   - Deadline countdown

2. **My RSVP**
   - Current response status
   - Guest list
   - Arrival/departure dates

3. **Accommodation Booking**
   - Available houses/rooms
   - Bed selection interface
   - Current booking status

4. **Food Preferences**
   - Catering menu voting
   - Contribution declaration form
   - Dietary restrictions form

5. **My Costs**
   - Personal expense summary
   - Amount owed/paid
   - Payment history

---

## 6. External Systems (Pink Stickies) 🩷

1. **Email Service** (SendGrid, AWS SES, etc.)
   - Send invitations
   - Send reminders
   - Send notifications

2. **SMS Service** (Twilio, etc.)
   - Send SMS reminders
   - Send urgent notifications

3. **Payment Gateway** (Stripe, PayPal, etc.)
   - Process payments
   - Track transactions

4. **File Storage** (AWS S3, Cloudinary, etc.)
   - Store event images
   - Store receipts
   - Store room photos

5. **Calendar Integration** (Google Calendar, iCal, etc.)
   - Add event to personal calendar
   - Send calendar invites

6. **Notification Service** (Firebase, OneSignal, etc.)
   - Push notifications to mobile apps

---

## 7. Hot Spots (Red Stickies) 🔴
*Areas of complexity, uncertainty, or potential issues*

### Critical Hot Spots

#### ✅ HS-1: "No Response" Status Complexity (RESOLVED)
**Issue**: How to handle buffer planning without assuming guests won't come  
**Resolution**:
- **All dashboards** (food, accommodation, costs) always show **both scenarios side by side** — no toggle, no default
  - Left/Confirmed column: Accepted + Late Response attendees only
  - Right/Buffer column: Confirmed + No Response attendees
- **NO_RESPONSE assumptions in buffer calculations**:
  - Alcohol: counted as **non-drinker** (optimistic — avoids over-ordering alcohol)
  - Guests: counted as **1 adult only** (their own person, unknown guests ignored)
  - Age tier: counted as **adult** (100% rate)
- **Rationale**: buffer exists to avoid being caught short on beds/food, but keeps alcohol and guest estimates conservative
**Impact**: All planning views must render two columns simultaneously; NO_RESPONSE projection rules must be consistent across accommodation, food, and cost contexts

#### ✅ HS-2: Dual Scenario Calculations (RESOLVED)
**Issue**: Every quantity/cost calculation needs both confirmed and buffer views  
**Resolution**: Both scenarios always displayed side by side (see HS-1). Same calculation engine, two input sets:
- Confirmed set: status IN (ACCEPTED, LATE_RESPONSE) with full attendee data
- Buffer set: Confirmed set + NO_RESPONSE (each counted as 1 adult, non-drinker, no unknown guests)
**Impact**: Read models must project both scenarios; consider caching with invalidation on RSVP status changes

#### ✅ HS-3: Accommodation Overbooking (RESOLVED)
**Issue**: What if "No Response" guests show up and accommodation is full?  
**Resolution**:
- **Hard capacity limit**: system enforces max beds per house/room — no overbooking allowed under any circumstance
- **Dual assignment mode**: beds can be assigned by the organizer OR selected by the family member / guest themselves (hybrid self-service model, consistent with the accommodation hybrid booking mode already documented)
- **No risk indicators**: organizer manages accommodation planning manually — no system-generated overflow alerts
- **Last-minute situations**: out of scope — the app has no responsibility beyond assignment management
**Impact**: Accommodation aggregate enforces hard capacity; assignment action is available to both organizer (assign) and family member/guest (self-select)

#### ✅ HS-4: Food Quantity Standards (RESOLVED)
**Issue**: Portion sizes vary by culture/family  
**Resolution**:
- **Age-based tiers** — default values (all thresholds and percentages configurable per event by organizer):
  - **Free tier**: under **6 years old** → 0% (no food cost, no alcohol cost)
  - **Child tier**: **6 to 12 years old** → **50%** of adult rate (no alcohol cost ever)
  - **Adult tier**: **12 years old and over** → 100% (alcohol if drinker)
- **Applies to both**: food quantity planning AND cost calculation — same ratios used consistently
- **Alcohol**: children are **always** excluded from alcohol costs and quantities, regardless of age tier settings
**Impact**: Event aggregate must store age tier configuration (free threshold, child threshold, child percentage); attendee age must be captured at RSVP time

#### ✅ HS-5: Late RSVP Changes (RESOLVED)
**Issue**: Guest changes RSVP after catering order placed  
**Resolution**:
- **Deadline is hard for existing RSVPs**: once a guest has submitted their RSVP, it cannot be changed after the RSVP deadline — the form is disabled with a clear message explaining why
- **No override**: nobody (including the organizer) can unlock a submitted RSVP after the deadline passes
- **LATE_RESPONSE status** — applies only to guests who had NO_RESPONSE before the deadline:
  - They can still submit a limited first-time RSVP after the deadline: attendance (coming / not coming) + food contributions only
  - They **cannot** select from the catering menu — menu choices are locked at the RSVP deadline
- **Late RSVP window**: organizer-configurable — a fixed window before the event start (e.g., "allow late responses up to X days/weeks before the event")
- **Organizer notification**: both in-app notification and email when a LATE_RESPONSE is submitted
**Impact**: RSVP aggregate enforces deadline lock; RSVP form distinguishes full submission (pre-deadline) from limited late submission (post-deadline, pre-event window); Event stores late-RSVP-window configuration; ReminderService sends organizer dual notifications on late response

#### ✅ HS-6: Guest vs. User Identity (RESOLVED)
**Issue**: Are "guests" (invited by family members) users or just data?  
**Resolution**:
- **Both modes supported**: Family member can provide guest email (system sends invitation directly) OR family member submits RSVP on guest's behalf
- **Guest status model**: Guests use the same status model as family members (PENDING, ACCEPTED, DECLINED, NO_RESPONSE, LATE_RESPONSE, CONFIRMED)
- **Deadline**: Guests share the same RSVP deadline as the event (not a new countdown from when they're added)
- **Dietary restrictions**: Each guest provides their own dietary restrictions
- **Arrival/Departure dates**: Guests default to the same dates as their host family member. System displays informational message: "Your guest will be counted with the same arrival/departure schedule as you." Can be overridden if needed.
**Impact**: User model supports both direct and proxy guest management

#### ✅ HS-7: Multi-Event Coordination (RESOLVED)
**Issue**: Multiple events per year — shared data?  
**Resolution**:
- **Dietary restrictions**: stored on the User profile and pre-filled in the RSVP form for each new event — guest must explicitly confirm or update before submitting (no silent carry-over)
- **Accommodation preferences**: organizer sees a reference hint of past assignments (e.g., "Last event: House B, Room 2") but nothing is auto-booked — beds are assigned fresh each event
- **Guest lists**: organizer can import the attendee list from a previous event as a starting point — presented as suggestions only, not auto-invited; each new event requires a fresh invitation cycle
- **Data scope**: RSVP, accommodation, and cost records are strictly scoped per event — no cross-event data in normal views; a separate organizer history section provides cross-event trends (attendance summaries, cost history)
**Impact**: User aggregate stores dietary restrictions and preferences as profile fields; Event creation wizard offers "import guest list from previous event"; Accommodation dashboard shows past assignment hint per guest; History view is a separate organizer-only read model

#### ✅ HS-8: Catering Order Timing (RESOLVED)
**Issue**: When to finalize and place catering order?  
**Resolution**:
- **No system prompt**: organizer decides independently when to review and place the catering order — no automated "ready to order" notification
- **Automatic catering lock**: triggered at the RSVP deadline (same cutoff date/time) — catering quantities are automatically frozen into a snapshot at that moment
- **Post-lock quantities**: quantities remain frozen — the locked snapshot represents what the organizer committed to order; no live updates after the lock
- **Order facilitation**: the app generates a shopping list / order summary (printable / shareable export) based on the locked snapshot — the organizer places the actual order manually off-system (phone, email, etc.)
- **No caterer integration** in MVP
**Impact**: Meal aggregate gains a CateringLocked state triggered automatically at RSVP deadline; a CateringOrderLocked domain event is emitted; locked quantities stored as a snapshot; shopping list export is a new organizer action on the Meal context

#### ✅ HS-9: Cost Splitting Complexity (RESOLVED)
**Issue**: Multiple ways families split costs  
**Resolution**:
- **Calculation basis**: Per meal attended, not flat per event
  - Example: arrive Friday dinner, leave Saturday lunch → pays for 3 meals only
  - Fairness principle: you pay exactly for what you consume
- **Age tiers** (resolved in HS-4 — defaults overridable by organizer):
  - Free tier (under 6): 0% — no food cost, no alcohol cost
  - Child tier (6–12): 50% food rate — no alcohol cost ever
  - Adult tier (12+): 100% food rate + alcohol if drinker
- **Alcohol costs**: tracked separately — only adult drinkers pay for alcohol
  - Non-drinkers and all children are never charged for alcohol
  - Alcohol cost split equally among drinkers who attended that meal
- **Guest costs**: host family member pays for all their guests — guests never pay directly
  - A family member's bill = their own meals + all their guests' meals (at respective age-tier rates)
  - Alcohol shares for drinking guests are billed to the host family member
- **Formula (per family member)**:
  - Food bill: `Σ ( meals_attended × meal_food_rate × age_tier_factor )` for self + each guest
  - Alcohol bill: `Σ ( alcohol_cost_per_meal / drinker_count_at_meal )` for each meal attended as drinker (adults only)
  - Total bill: food bill + alcohol bill
**Impact**: Expense aggregate must separate alcohol from food; Event must store age tier config; attendee age captured at RSVP time

#### ✅ HS-10: Contribution Coordination Race Condition (RESOLVED)
**Issue**: Multiple people might declare same contribution simultaneously  
**Resolution**:
- **All contributions are open**: any family member can bring any item — there are no exclusive or unique slots; no first-come-first-served locking
- **Duplicates are allowed with a count warning**: when a guest claims a slot already taken, they see a friendly message showing the count only — e.g., "2 people are already bringing wine" — no contributor names exposed to other guests
- **Organizer full visibility**: the organizer sees the full contributor list with names for each contribution slot, enabling coordination if needed
- **No complex locking required**: optimistic concurrency is sufficient — contribution declarations are low-frequency events in a family context
**Impact**: Contribution aggregate stores contributor list per slot; UI shows count-only warning to guests on duplicate claim; organizer view exposes full contributor names; no claim reservation or distributed lock needed

#### ✅ HS-11: Reminder Fatigue (RESOLVED)
**Issue**: Too many reminders annoy family members  
**Resolution**:
- **Maximum reminders**: a fixed cap defined by the organizer at the **application level** (global setting, not per event) — all events share the same configured maximum
- **User opt-out**: family members can opt out of automated reminders in their profile; the organizer can override this opt-out for urgent communications
- **Tone**: same message template used for all reminders — no escalating or varying tone
- **No ad-hoc override**: only the automated reminder schedule applies — the organizer cannot send manual one-off reminders outside the schedule
**Impact**: Application settings aggregate stores global reminder cap; User aggregate stores notification opt-out preference; ReminderService respects opt-out but accepts organizer-flagged urgent override

#### ✅ HS-12: Mobile Offline Support (RESOLVED)
**Issue**: Family members in rural areas or traveling  
**Resolution**:
- **Offline support is out of scope**: the application requires an active internet connection at all times
- No offline mode, no local data caching strategy, no sync mechanism, no conflict resolution needed
- Users without connectivity will see standard network error states
**Impact**: No offline architecture required; standard online-only web/mobile app approach applies

---

## 8. Bounded Contexts

Based on the event storm, we identify these potential bounded contexts:

### 1. **Event Organization Context**
- **Purpose**: Event lifecycle management
- **Aggregates**: Event
- **Language**: Event, Organizer, Publish, Archive

### 2. **Invitation & RSVP Context**
- **Purpose**: Managing invitations and responses
- **Aggregates**: Invitation, RSVP
- **Language**: Invitation, RSVP, Deadline, Reminder, Status, Buffer, No Response, Confirmed

### 3. **Accommodation Context**
- **Purpose**: Housing and bed assignment
- **Aggregates**: Accommodation (House), Room, Bed
- **Language**: House, Room, Bed, Reserve, Assign, Capacity, Night Stay

### 4. **Meal Planning Context**
- **Purpose**: Food coordination
- **Aggregates**: Meal, MenuItem, Contribution
- **Language**: Meal, Menu, Catering, Contribution, Vote, Quantity, Portion, Dietary Restriction

### 5. **Financial Context**
- **Purpose**: Expense tracking and cost sharing
- **Aggregates**: Expense, Payment
- **Language**: Expense, Cost, Split, Payment, Budget, Receipt

### 6. **User & Access Context**
- **Purpose**: User management and authentication
- **Aggregates**: User, Role
- **Language**: User, Guest, Organizer, Permission, Profile

---

## 9. Context Map

```
┌─────────────────────────────┐
│   Event Organization        │
│   (Upstream/Core)           │
└──────────┬──────────────────┘
           │ Published Event
           ├──────────────────────────┐
           │                          │
           ▼                          ▼
┌──────────────────────┐   ┌─────────────────────┐
│  Invitation & RSVP   │   │   Accommodation     │
│   (Core Domain)      │   │   (Core Domain)     │
└──────┬───────────────┘   └──────┬──────────────┘
       │ RSVP Status              │ Bed Availability
       │ Guest Count              │ Night Stay Info
       │                          │
       ├──────────┬───────────────┤
       │          │               │
       ▼          ▼               ▼
┌──────────────────────────────────────┐
│      Meal Planning Context           │
│      (Core Domain)                   │
│  - Needs RSVP status for quantities  │
│  - Needs night stay for meal counts  │
└──────────────┬───────────────────────┘
               │ Cost Data
               │ (catering orders)
               ▼
┌──────────────────────────┐
│    Financial Context     │
│    (Supporting)          │
└──────────────────────────┘

┌──────────────────────────┐
│  User & Access Context   │
│  (Generic Subdomain)     │
└──────────────────────────┘
   (Used by all contexts)
```

### Context Relationships:

1. **Event Organization → Invitation & RSVP**: Partnership/Shared Kernel
   - Event publishes, Invitation sends

2. **Invitation & RSVP → Accommodation**: Customer/Supplier
   - RSVP provides guest list and dates
   - Accommodation validates guest eligibility

3. **Invitation & RSVP → Meal Planning**: Customer/Supplier
   - RSVP provides attendance counts
   - RSVP provides dietary restrictions

4. **Accommodation → Meal Planning**: Customer/Supplier
   - Accommodation provides night-by-night attendance
   - Helps identify peak attendance for meal planning

5. **Meal Planning → Financial**: Customer/Supplier
   - Meal provides cost data
   - Financial tracks catering expenses

6. **User & Access → All**: Published Language
   - User context provides authentication
   - All contexts consume user identity

---

## 10. Next Steps & Action Items

### Immediate Actions:
1. ✅ Map domain events and aggregates
2. ✅ Resolve all hot spots (HS-1 through HS-12)
3. ⬜ Define aggregate boundaries more precisely
4. ⬜ Design entity schemas based on aggregates
5. ⬜ Write user stories for remaining epics (Epic 1, 2, 4, 5, 6)

### Open Questions for Stakeholders:
*All hot spots resolved — no open questions remain.*

### Domain Refinement:
1. Detail invariants for each aggregate
2. Define value objects (Money, DateRange, Quantity, etc.)
3. Map integration events between contexts
4. Design anti-corruption layers for external systems
5. Define ubiquitous language glossary

### Technical Decisions (informed by hot spot resolutions):
- **Offline support**: out of scope — standard online-only app (HS-12)
- **Catering lock**: automatic at RSVP deadline; quantities frozen as snapshot (HS-8)
- **Contribution concurrency**: optimistic concurrency — all slots open, count-only warnings (HS-10)
- **CQRS read models**: dual-scenario projections required (HS-1, HS-2)
- **RSVP immutability**: submitted RSVPs locked at deadline; LATE_RESPONSE for first-time post-deadline only (HS-5)

---

## Workshop Participants
*To be filled in:*
- [ ] Domain Experts (Organizers who have run cousinades)
- [ ] Technical Team
- [ ] UX Designers
- [ ] Stakeholders

## References
- Hestia Specification: `/docs/specifications/hestia-specification.md`
- Domain Entities: `/docs/domain/entities/`
- Event Storming Guide: Alberto Brandolini's "Introducing Event Storming"

---

*Workshop Document Version 1.2*  
*Last Updated: 2026-02-25*
