# Epic 6: Cost Management

**Epic Owner**: Organizer  
**Status**: 🔴 Not Started  
**Priority**: HIGH (Primary Feature)

## Epic Description
Complete cost tracking and settlement system for the family reunion. Expenses are recorded per category, alcohol costs are isolated and billed only to adult drinkers, and food costs are split on a per-meal-attended basis applying age tiers (FREE / CHILD / ADULT). Hosts pay for all their guests. Both a confirmed-attendees cost estimate and a with-buffer estimate are always shown simultaneously.

## Epic Goals
- Record and categorise all event expenses
- Isolate alcohol costs from food costs in every calculation
- Apply age-tier multipliers (FREE 0%, CHILD 50%, ADULT 100%) to food bills
- Allocate alcohol costs exclusively to adult drinkers who attended the meal
- Bill host family members for their guests' meals (guests never receive a direct bill)
- Display dual cost scenarios (confirmed + with-buffer) at all times — no toggle
- Track payments and produce settlement summaries

---

## User Stories

### Story E6-01: Record Expense
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 3

**As an** organizer  
**I want to** record an expense with its details and category  
**So that** all event costs are tracked and available for splitting

#### Acceptance Criteria
1. **Given** I am logged in as an organizer  
   **When** I add an expense with description, amount, category, payer, and payment date  
   **Then** the expense is saved and appears in the expense list

2. **Given** I am recording an expense  
   **When** I select a category  
   **Then** the available categories are: CATERING, ACCOMMODATION, TRANSPORTATION, ACTIVITIES, DECORATIONS, SUPPLIES, SERVICES, OTHER

3. **Given** I am recording an expense  
   **When** I optionally upload a receipt image or PDF  
   **Then** the receipt is attached to the expense record

4. **Given** an expense is saved  
   **When** its amount exceeds the auto-approval threshold (€100)  
   **Then** it is marked PENDING and awaits organizer approval before being included in splits

#### Happy Path
1. Organizer navigates to "Expenses" section
2. Organizer clicks "Add Expense"
3. Organizer fills in:
   - Description (e.g., "Catering for Saturday Dinner")
   - Amount (e.g., €450.00)
   - Category (e.g., CATERING)
   - Payer (family member who paid)
   - Payment date
   - Payment method (CASH, BANK_TRANSFER, CHECK, MOBILE_PAYMENT, CREDIT_CARD, OTHER)
   - Optional: receipt upload, notes, linked meal or accommodation
4. Organizer submits the form
5. System saves the expense (auto-approves if ≤ €100, else marks PENDING)
6. Expense appears in the list with its status

#### Edge Cases
- **Scenario**: Amount is zero or negative
  - **Expected**: Validation error; expense cannot be saved

- **Scenario**: Payer has DECLINED or NO_RESPONSE RSVP status
  - **Expected**: System rejects the payer selection with an error message

- **Scenario**: Receipt file exceeds 5 MB or has an unsupported format
  - **Expected**: Upload rejected with guidance on accepted formats (jpg, png, pdf, max 5 MB)

- **Scenario**: Organizer submits without a description
  - **Expected**: Validation error (description is required, 3–500 chars)

#### Technical Notes
- Store `receiptUrl` as a validated HTTPS URL pointing to uploaded file
- Auto-approve expenses ≤ €100; for larger amounts, require explicit organizer approval
- Link catering expenses to a specific meal via `relatedMealId` to support per-meal calculations

#### Dependencies
- E2-01: Event creation (event must exist)
- E3-02: RSVP submission (payer must have a valid RSVP)

---

### Story E6-02: Separate Alcohol Costs
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 3

**As an** organizer  
**I want to** mark part of an expense (or a whole expense) as alcohol  
**So that** alcohol costs are isolated from food costs and allocated only to adult drinkers

#### Acceptance Criteria
1. **Given** I am recording or editing a CATERING expense  
   **When** I mark an amount as the alcohol portion  
   **Then** the system stores the alcohol sub-total separately from the food sub-total

2. **Given** an alcohol amount is recorded for a meal  
   **When** cost splits are calculated  
   **Then** the alcohol cost is distributed exclusively among adults who attended that meal AND declared they drink; no other attendees are included

3. **Given** no alcohol expenses have been recorded for an event  
   **When** cost splits are calculated  
   **Then** alcohol cost for every attendee is €0.00 (not an error, not hidden)

4. **Given** a CATERING expense has both food and alcohol portions  
   **When** displayed in the expense list  
   **Then** both portions are shown distinctly (e.g., "Food: €320.00 / Alcohol: €130.00")

#### Happy Path
1. Organizer adds (or edits) a CATERING expense
2. Organizer enters total amount (e.g., €450.00)
3. Organizer toggles "Include alcohol portion" and enters alcohol amount (e.g., €130.00)
4. System stores food portion = €320.00 and alcohol portion = €130.00
5. During split calculation, food portion follows standard age-tier rules; alcohol portion goes only to adult drinkers who attended that meal

#### Edge Cases
- **Scenario**: Alcohol portion is greater than total expense amount
  - **Expected**: Validation error; alcohol portion cannot exceed total

- **Scenario**: No adult drinkers attended a meal that has an alcohol cost
  - **Expected**: Alcohol cost for that meal is €0.00 per person (no division-by-zero error); organizer is notified that the alcohol portion was unallocated

- **Scenario**: Organizer records alcohol as a fully separate expense (no food component)
  - **Expected**: System treats the whole amount as alcohol cost for the linked meal

#### Technical Notes
- Introduce an `alcoholAmount` field (Decimal, default 0) on the Expense entity; `foodAmount = amount − alcoholAmount`
- Alcohol amounts must be linked to a specific meal (`relatedMealId`) to enable per-meal allocation
- Never include alcohol costs in the food bill calculation

#### Dependencies
- E6-01: Record expense (expense must exist)
- E6-03: Declare drinking preference (needed to identify drinkers)

---

### Story E6-03: Declare Drinking Preference
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 2

**As an** adult family member  
**I want to** declare whether I drink alcohol when I submit my RSVP  
**So that** alcohol costs are allocated only to those who actually drink

#### Acceptance Criteria
1. **Given** I am an adult (AttendeeType = ADULT) submitting my RSVP  
   **When** I fill in the RSVP form  
   **Then** I see a question: "Do you drink alcohol?" with options YES / NO

2. **Given** I declare that I drink alcohol  
   **When** cost splits are calculated  
   **Then** I am included in the alcohol cost pool for every meal I attend

3. **Given** I declare that I do not drink alcohol  
   **When** cost splits are calculated  
   **Then** I am excluded from the alcohol cost pool for every meal

4. **Given** a guest is a CHILD (AttendeeType = CHILD or FREE)  
   **When** cost splits are calculated  
   **Then** the child is never included in the alcohol cost pool, regardless of any setting

5. **Given** an adult has not declared a drinking preference  
   **When** cost splits are calculated  
   **Then** the system treats them as a non-drinker (excluded from alcohol pool)

#### Happy Path
1. Adult family member opens RSVP form
2. Form displays "Drinking preference" field (adults only)
3. Member selects "Yes, I drink alcohol"
4. RSVP is saved with `drinkingPreference = DRINKER`
5. During cost calculation, member is included in the alcohol pool for meals they attend

#### Edge Cases
- **Scenario**: Adult changes drinking preference after initial RSVP (within deadline)
  - **Expected**: Updated preference is saved and used in all subsequent calculations

- **Scenario**: Organizer has not recorded any alcohol expenses
  - **Expected**: Drinking preference has no effect; alcohol bill for all attendees is €0.00

- **Scenario**: A guest is managed in Proxy mode by a host family member
  - **Expected**: Host declares the drinking preference on behalf of each proxy adult guest

#### Technical Notes
- Add `drinkingPreference` field (Enum: DRINKER | NON_DRINKER, nullable) to the RSVP entity
- Null value is treated as NON_DRINKER in all calculations
- Field is only rendered in the RSVP form for AttendeeType = ADULT
- Children (CHILD, FREE) have no such field and are always excluded from alcohol costs

#### Dependencies
- E3-02: RSVP submission (preference captured at RSVP time)

---

### Story E6-04: Calculate Cost Split
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 5

**As an** organizer  
**I want** the system to calculate each person's bill automatically  
**So that** cost splitting is fair, transparent, and consistent with the event's business rules

#### Acceptance Criteria
1. **Given** meal expenses and attendance data are available  
   **When** the system calculates cost splits  
   **Then** each person's food bill equals the sum of (meal food rate × age-tier factor) for each meal they attended

2. **Given** alcohol expenses and drinking preferences are recorded  
   **When** the system calculates cost splits  
   **Then** each meal's alcohol cost is divided equally among adult drinkers who attended that meal; all other attendees receive €0.00 for alcohol

3. **Given** a family member brought guests  
   **When** the system calculates cost splits  
   **Then** the host family member's bill includes the food and alcohol costs for all their guests; guests themselves receive no bill

4. **Given** cost splits are calculated  
   **When** results are displayed  
   **Then** both the confirmed-attendees scenario and the with-buffer scenario are shown simultaneously for each person and in totals

5. **Given** an attendee's arrival and departure dates are recorded  
   **When** cost splits are calculated  
   **Then** only the meals within their stay are included in their bill (meal-by-meal, not a flat per-event rate)

#### Happy Path
1. System retrieves all approved expenses with food and alcohol portions per meal
2. System retrieves meal attendance per person (arrival/departure → list of meals attended)
3. For each attendee (including guests aggregated to their host):
   - **Food bill** = Σ (mealFoodRate × ageTierFactor) for each attended meal
     - ADULT factor: 1.0 (100%)
     - CHILD factor: 0.5 (50%)
     - FREE factor: 0.0 (0%)
   - **Alcohol bill** = Σ (mealAlcoholCost ÷ drinkerCount) for each attended meal where attendee is an adult drinker
   - **Total** = food bill + alcohol bill
4. Guest bills are added to their host's total; no separate line for guests
5. System displays two side-by-side columns:
   - **Confirmed**: calculations using ACCEPTED + LATE_RESPONSE attendees only
   - **With Buffer**: calculations using Confirmed + NO_RESPONSE attendees
6. Each person sees their own breakdown; organizer sees all breakdowns

#### Edge Cases
- **Scenario**: A guest attends but their host declines
  - **Expected**: Guest is excluded from all cost calculations (follows host RSVP, see E3-11)

- **Scenario**: An attendee is marked FREE (age ≤ freeTierMaxAge)
  - **Expected**: Their food bill is €0.00 and they are never charged alcohol costs

- **Scenario**: No drinkers attended a meal with an alcohol expense
  - **Expected**: Alcohol cost for that meal goes unallocated (€0.00 per person); organizer is warned

- **Scenario**: An attendee's arrival/departure spans only part of the event
  - **Expected**: Only meals within their stay are billed; meals outside their dates are excluded

- **Scenario**: Age tier thresholds were customised by the organizer
  - **Expected**: Cost calculation uses the event-level `ageTierConfig`, not global defaults

- **Scenario**: Buffer attendees (NO_RESPONSE) are shown in with-buffer scenario
  - **Expected**: Their estimated bill appears in the with-buffer column only; they receive no payment request until they confirm

#### Technical Notes
- Calculation is meal-by-meal: iterate over each meal, retrieve attendees, apply tier factors
- `mealFoodRate` = (meal total food cost) / (sum of tier factors for all attending adults + children + free)
- Alcohol pool = drinkers who attended the meal (MealAttendance = ATTENDING AND drinkingPreference = DRINKER AND AttendeeType = ADULT)
- Store calculated shares as `ExpenseShare` records (one per person per expense)
- Recalculate whenever attendance, drinking preferences, or expenses change
- Both scenario columns computed from same formula; only the attendee set differs

#### Dependencies
- E6-01: Record expense
- E6-02: Separate alcohol costs
- E6-03: Declare drinking preference
- E3-02: RSVP submission (attendance and meal selection)
- E3-07: Dual-scenario planning (for confirmed vs. buffer logic)

---

### Story E6-05: Record Payment
**Status**: 🔴 Not Started  
**Priority**: Medium  
**Story Points**: 3

**As an** organizer or family member  
**I want to** record a payment against my bill  
**So that** the system reflects how much has been settled and what remains outstanding

#### Acceptance Criteria
1. **Given** a person has an outstanding bill  
   **When** the organizer (or the person themselves) records a payment  
   **Then** the payment is saved with amount, method, and date, and the bill's remaining balance is updated

2. **Given** a payment is recorded  
   **When** the payment amount equals the remaining balance  
   **Then** the bill's PaymentStatus transitions to PAID

3. **Given** a payment is recorded  
   **When** the payment amount is less than the remaining balance  
   **Then** the bill's PaymentStatus transitions to PARTIAL

4. **Given** an organizer decides to waive a person's bill  
   **When** the organizer applies a waiver  
   **Then** the PaymentStatus is set to WAIVED and no further payment is expected

5. **Given** a payment needs to be reversed  
   **When** the organizer records a refund  
   **Then** the PaymentStatus transitions to REFUNDED and the amount is subtracted from total received

#### Happy Path
1. Organizer opens the financial dashboard and selects a person with an outstanding balance
2. Organizer clicks "Record Payment"
3. Organizer enters:
   - Amount paid
   - Payment method (CASH, BANK_TRANSFER, CHECK, MOBILE_PAYMENT, CREDIT_CARD, OTHER)
   - Payment date
   - Optional reference number or note
4. System saves the payment
5. PaymentStatus updates: PENDING → PARTIAL (if partial) or PAID (if full)
6. Remaining balance is recalculated and displayed
7. Person receives a notification confirming their payment was recorded

#### Edge Cases
- **Scenario**: Payment amount exceeds the outstanding balance
  - **Expected**: Validation warning; organizer must confirm the overpayment or adjust the amount

- **Scenario**: Bill is already in PAID status
  - **Expected**: System prevents adding another payment; organizer must record a refund first if correction is needed

- **Scenario**: Bill is WAIVED but a payment is later received
  - **Expected**: Organizer can record the payment; status transitions from WAIVED to PAID

#### Technical Notes
- PaymentStatus lifecycle: PENDING → PARTIAL → PAID / WAIVED / REFUNDED
- Store each payment as a record linked to the `ExpenseShare`; allow multiple partial payments over time
- Send PAYMENT_RECEIVED notification to the payer on each recorded payment

#### Dependencies
- E6-04: Calculate cost split (bill must exist before payment can be recorded)

---

### Story E6-06: View Financial Dashboard
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 3

**As an** organizer  
**I want to** view a financial dashboard with total expenses, per-person breakdowns, and payment statuses  
**So that** I have full visibility into the event's financial state at a glance

#### Acceptance Criteria
1. **Given** I open the financial dashboard  
   **When** expenses and payments are recorded  
   **Then** I see the total expense amount and how much has been collected vs. outstanding

2. **Given** I view the dashboard  
   **When** cost splits are calculated  
   **Then** I see a per-person breakdown of food bill, alcohol bill, and total bill for each family member (including their guests aggregated into their line)

3. **Given** I view the dashboard  
   **When** two scenarios are available  
   **Then** both the confirmed and with-buffer cost estimates are displayed simultaneously in side-by-side columns — there is no toggle to hide either scenario

4. **Given** a budget target has been set for the event  
   **When** I view the dashboard  
   **Then** I see total expenses vs. target, and remaining budget

5. **Given** I view the payment status section  
   **When** payments are recorded  
   **Then** each person's PaymentStatus (PENDING / PARTIAL / PAID / WAIVED / REFUNDED) is shown with their outstanding balance

#### Happy Path
1. Organizer navigates to "Financial Dashboard"
2. Dashboard shows:
   - **Summary bar**: Total expenses | Total collected | Outstanding balance
   - **Budget tracker**: Expenses to date vs. target budget (if set)
   - **Dual-scenario cost table** (always both columns visible):
     | Person | Food Bill | Alcohol Bill | Total (Confirmed) | Total (With Buffer) | Status |
     |--------|-----------|--------------|-------------------|---------------------|--------|
     | Marie (+ 2 guests) | €85.00 | €12.00 | €97.00 | €120.00 | PARTIAL |
   - **Expense list by category**: CATERING €450, ACTIVITIES €200, …
3. Organizer can filter by status (PENDING, PARTIAL, PAID) or search by name
4. Each row links to the person's detailed breakdown

#### Edge Cases
- **Scenario**: No expenses have been recorded yet
  - **Expected**: Dashboard shows zeroes with a prompt to add the first expense

- **Scenario**: Cost splits have not been calculated yet
  - **Expected**: Per-person column shows "Pending calculation" with a button to trigger the calculation

- **Scenario**: Budget target was not set
  - **Expected**: Budget tracker section is hidden; no error shown

- **Scenario**: Large event (100+ attendees)
  - **Expected**: Per-person table is paginated; totals always visible at top

#### Technical Notes
- Both scenario columns are always rendered; never hidden behind a toggle
- Dashboard statistics are cached and refreshed on expense or payment changes
- Color coding: PAID → green, PARTIAL → orange, PENDING → yellow, WAIVED → grey, REFUNDED → blue

#### Dependencies
- E6-04: Calculate cost split
- E6-05: Record payment
- E3-07: Dual-scenario planning (confirmed vs. buffer logic)

---

### Story E6-07: Export Financial Report
**Status**: 🔴 Not Started  
**Priority**: Low  
**Story Points**: 2

**As an** organizer  
**I want to** export a financial summary  
**So that** I can share it with family members or keep it as an official record of the event's costs

#### Acceptance Criteria
1. **Given** I am on the financial dashboard  
   **When** I click "Export Report"  
   **Then** I can choose PDF or a shareable summary link

2. **Given** I export the report  
   **When** the export is generated  
   **Then** it includes: total expenses by category, per-person breakdown (both scenarios), payment statuses, and outstanding balances

3. **Given** I generate a shareable link  
   **When** I share it  
   **Then** recipients can view the report in a read-only browser view without needing to log in

#### Happy Path
1. Organizer clicks "Export Report" on the financial dashboard
2. System displays export options: PDF download | Shareable link
3. Organizer selects PDF
4. System generates PDF containing:
   - Event name and dates
   - Total expenses, collected, outstanding
   - Expense breakdown by category
   - Per-person bills (confirmed scenario and with-buffer scenario, side by side)
   - Payment status per person
5. PDF is downloaded to organizer's device

#### Edge Cases
- **Scenario**: No expenses recorded
  - **Expected**: Export still works; report shows €0.00 totals with a note

- **Scenario**: Cost splits have not been calculated
  - **Expected**: Per-person section shows "Not yet calculated" in the export

- **Scenario**: Shareable link is accessed after the event is archived
  - **Expected**: Report is still accessible (read-only) with an "event ended" notice

#### Technical Notes
- Use a server-side PDF generation library (e.g., Puppeteer, wkhtmltopdf)
- Shareable links are read-only, require no authentication, and expire after 90 days
- Both cost scenarios are always included in every export format

#### Dependencies
- E6-06: View financial dashboard (data source for the report)

---

## Epic Summary

**Total Stories**: 7  
**Total Story Points**: 21  
**Estimated Duration**: 3–4 sprints (2 weeks each)

### Priority Breakdown
- **High Priority**: 5 stories (E6-01, E6-02, E6-03, E6-04, E6-06)
- **Medium Priority**: 1 story (E6-05)
- **Low Priority**: 1 story (E6-07)

### Development Order (Recommended)
1. E6-01: Record expense (foundation — no costs without expenses)
2. E6-03: Declare drinking preference (needed by split engine)
3. E6-02: Separate alcohol costs (needed by split engine)
4. E6-04: Calculate cost split (core business logic)
5. E6-05: Record payment (settlement tracking)
6. E6-06: View financial dashboard (organizer visibility)
7. E6-07: Export financial report (reporting)

### Key Business Rules Summary
| Rule | Detail |
|------|--------|
| Per-meal billing | Attendees are billed only for the meals they attend (arrival/departure determines scope) |
| Age tier — FREE | 0% of food rate; never charged alcohol |
| Age tier — CHILD | 50% of food rate; never charged alcohol |
| Age tier — ADULT | 100% of food rate; alcohol only if declared drinker |
| Alcohol isolation | Alcohol costs are never mixed into the food calculation |
| Alcohol pool | Meal alcohol cost ÷ adult drinkers who attended that meal |
| Guest billing | Host pays all guest costs; guests receive no direct bill |
| Dual scenario | Confirmed (ACCEPTED + LATE_RESPONSE) and With Buffer (+ NO_RESPONSE) always visible simultaneously |
| Default drinking pref | Undeclared preference treated as NON_DRINKER |

### Testing Strategy
- Unit tests for split calculation engine (all age-tier combinations, zero-drinker edge case)
- Unit tests for alcohol isolation (food vs. alcohol totals must sum to expense total)
- Integration tests for guest-to-host aggregation
- Integration tests for dual-scenario calculation
- E2E tests for full expense → split → payment flow
- Snapshot tests for PDF export output
