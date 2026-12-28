# Epic 5: Food & Meal Planning

**Epic Owner**: Organizer  
**Status**: 🔴 Not Started  
**Priority**: HIGH (Primary Feature)

## Epic Description
Complete meal planning system for cousinade events, covering meal schedule creation, catering menu setup, guest voting, food contribution declarations, automatic catering lock at RSVP deadline, shopping list generation, and dietary restriction visibility. Quantities are always shown in dual scenario (confirmed + with-buffer). Age tiers (FREE=0%, CHILD=50%, ADULT=100%) apply to portion calculations.

## Epic Goals
- Allow organizers to schedule distinct meals across event dates
- Enable organizers to build a catering menu guests can vote on
- Let family members declare what they'll bring from home
- Automatically freeze quantities at RSVP deadline (no organizer action required)
- Give organizers a printable/shareable shopping list after lock
- Surface dietary restrictions across all attending guests

---

## User Stories

### Story E5-01: Create Meal Schedule
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 3

**As an** organizer  
**I want to** create meals for the event with a name, date, meal type, and expected attendance  
**So that** the event schedule clearly lists when each meal happens and who it's for

#### Acceptance Criteria
1. **Given** I am on the event management page  
   **When** I create a new meal with a name, date, meal type, and optional time/location  
   **Then** the meal appears in the event's meal schedule

2. **Given** I set a scheduledDate for a meal  
   **When** the date is outside the event's start/end date range  
   **Then** the system shows a validation error and prevents saving

3. **Given** I create multiple meals  
   **When** I view the schedule  
   **Then** meals are listed in chronological order grouped by date

4. **Given** I set a meal's type  
   **When** I select from the available types  
   **Then** only valid types are offered: BREAKFAST, BRUNCH, LUNCH, SNACK, DINNER, LATE_NIGHT

#### Happy Path
1. Organizer navigates to "Meals" section of the event
2. Organizer clicks "Add Meal"
3. Organizer fills in:
   - Name (e.g., "Friday Welcome Dinner")
   - Meal type: DINNER
   - Scheduled date: Friday July 12
   - Scheduled time: 19:00
   - Location: "Father's House – Patio" (optional)
   - Description (optional)
   - Is optional for guests: No
4. Organizer saves
5. Meal appears in the schedule for Friday, July 12
6. Organizer repeats for Saturday Breakfast, Saturday Grand Dinner, Sunday Brunch
7. Schedule shows four meals across three days

#### Edge Cases
- **Scenario**: scheduledDate is before event startDate or after event endDate
  - **Expected**: Validation error; meal cannot be saved

- **Scenario**: Two meals have the same date and time
  - **Expected**: System warns of overlap but allows save (organizer's responsibility)

- **Scenario**: Organizer deletes a meal that already has contributions or votes
  - **Expected**: Show confirmation warning listing linked data before deletion

- **Scenario**: Event has no meals
  - **Expected**: Empty state prompt encouraging organizer to add at least one meal

#### Technical Notes
- scheduledDate must be within event.startDate – event.endDate (inclusive)
- When a permitted DRAFT event start-date change reschedules its date range, each meal date shifts by the same calendar-day offset; meal local time and linked planning records are preserved (BR-E-010)
- Meal lifecycle starts at PLANNING status
- Dual-scenario attendee counts (confirmed vs. with-buffer) displayed on meal cards from the moment RSVPs arrive
- Age-tier breakdown (adults / children / free) shown on meal detail

#### Dependencies
- E2-01: Event creation (event must have start/end dates)
- E3-02: RSVP submission (to populate attendee counts)

---

### Story E5-02: Set Up Catering Menu
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 3

**As an** organizer  
**I want to** add catering menu items to a meal (name, category, description, base quantity)  
**So that** guests can see what is being considered and vote on it

#### Acceptance Criteria
1. **Given** a meal exists in PLANNING or MENU_READY status  
   **When** I add a menu item with name and category  
   **Then** the item appears on that meal's menu

2. **Given** I add at least one menu item  
   **When** I publish the menu  
   **Then** the meal transitions to MENU_READY (or VOTING_OPEN if voting is enabled) and guests can see the menu

3. **Given** I add menu items  
   **When** I set dietary tags (vegetarian, vegan, gluten-free, etc.)  
   **Then** the tags are stored and displayed to guests

4. **Given** the catering has been locked (status FINALIZED)  
   **When** I try to add or edit a menu item  
   **Then** the system rejects the action and shows a lock notice

#### Happy Path
1. Organizer opens "Saturday Grand Dinner" meal
2. Organizer clicks "Manage Menu"
3. Organizer adds items per category:
   - **Starters**: Melon with Parma Ham, Gazpacho (Vegan)
   - **Mains**: Grilled Salmon, Vegetarian Lasagna (Vegetarian)
   - **Sides**: Ratatouille, Basmati Rice
   - **Desserts**: Chocolate Fondant, Fruit Salad (Vegan, GF)
   - **Drinks**: Red Wine, Sparkling Water
4. Each item has name, optional description, price per unit, unit type, allergens, and dietary tags
5. Organizer publishes the menu
6. Meal status becomes VOTING_OPEN; guests can see the menu and vote

#### Edge Cases
- **Scenario**: Organizer publishes menu with zero items
  - **Expected**: System prevents publish with validation message "Add at least one item before publishing"

- **Scenario**: Organizer edits an item after voting has started
  - **Expected**: Allow edit but warn that existing votes for that item remain unchanged

- **Scenario**: Organizer tries to edit menu after catering lock
  - **Expected**: All edit controls disabled; lock banner displayed with lock timestamp

#### Technical Notes
- Items stored in meal_menu_items table with category, name, price_per_unit, allergens[], dietary_tags[]
- Units are selected from kilograms, grams, litres, pieces and portions; see BR-M-011 for quantity validation and the open weight-to-portion convention.
- Publish action sets meal.menuPublished = true and triggers status transition
- Categories: Starters, Mains, Sides, Desserts, Drinks (extendable)

#### Dependencies
- E5-01: Meal creation

---

### Story E5-03: Guest Votes on Catering Menu
**Status**: 🔴 Not Started  
**Priority**: Medium  
**Story Points**: 3

**As a** family member  
**I want to** vote on catering menu items (LIKE / DISLIKE / NEUTRAL / NONE_OF_THESE)  
**So that** the organizer can order items the family actually wants

#### Acceptance Criteria
1. **Given** the menu is published and voting is open  
   **When** I view a meal's menu  
   **Then** I can cast a vote (LIKE / DISLIKE / NEUTRAL / NONE_OF_THESE) for each item

2. **Given** I select "NONE_OF_THESE" for a category  
   **When** I submit  
   **Then** I can optionally enter a suggestion for that category

3. **Given** I have already voted  
   **When** I return to the menu before the deadline  
   **Then** I can change my vote

4. **Given** the RSVP deadline has passed (catering is locked)  
   **When** I view the menu  
   **Then** all voting controls are disabled and a "Voting closed" notice is shown

#### Happy Path
1. Guest navigates to "Saturday Grand Dinner" menu
2. For each category, guest sees the available items with vote buttons
3. Guest votes LIKE on Grilled Salmon and Vegetarian Lasagna
4. Guest votes DISLIKE on Chocolate Fondant
5. Guest selects NONE_OF_THESE for Desserts and types "Apple Tart" as suggestion
6. Guest submits votes
7. Confirmation message: "Your votes have been saved"
8. Organizer sees aggregated vote counts per item in the dashboard

#### Edge Cases
- **Scenario**: Guest accesses voting form after RSVP deadline
  - **Expected**: Form is read-only with "Voting closed" banner; no submission possible

- **Scenario**: Guest has DECLINED status and attempts to vote
  - **Expected**: System rejects vote; only attending guests (ACCEPTED, LATE_RESPONSE, NO_RESPONSE) can vote

- **Scenario**: Guest votes and then changes RSVP to DECLINED
  - **Expected**: Votes remain stored but excluded from organizer's aggregated totals

- **Scenario**: Menu item is removed after a guest voted on it
  - **Expected**: Vote record removed; guest sees updated menu on next visit

#### Technical Notes
- Vote options: LIKE, DISLIKE, NEUTRAL, NONE_OF_THESE (per item per user — unique constraint)
- meal_votes table with (menu_item_id, user_id) unique key
- Denormalize vote_count on meal_menu_items for display performance
- Voting disabled automatically when catering locks (E5-05); no separate voting-deadline mechanism needed in MVP
- Organizer sees per-item vote breakdown (LIKE/DISLIKE/NEUTRAL counts + NONE_OF_THESE count + suggestions)

#### Dependencies
- E5-02: Catering menu must be published
- E3-02: RSVP required to establish guest identity

---

### Story E5-04: Declare Food Contribution
**Status**: 🔴 Not Started  
**Priority**: Medium  
**Story Points**: 3

**As a** family member  
**I want to** declare what food or drink I'll bring to a meal  
**So that** the organizer knows what the family is contributing and can adjust the catering order

#### Acceptance Criteria
1. **Given** contributions are enabled for a meal  
   **When** I declare a contribution (item name, category, estimated quantity, meal)  
   **Then** my contribution is recorded and visible to the organizer

2. **Given** another family member has already declared the same item  
   **When** I declare the same item  
   **Then** I see "N people are already bringing [item]" — contributor names are NOT shown to me

3. **Given** I am the organizer  
   **When** I view contributions for a meal  
   **Then** I see the full list of contributors with their names for each item

4. **Given** I have declared a contribution  
   **When** I want to cancel it  
   **Then** I can remove my declaration at any time before the event

#### Happy Path
1. Guest navigates to "Saturday Grand Dinner" → "Contribute Food"
2. Guest fills in:
   - Item name: "Tarte Tatin"
   - Category: Desserts
   - Estimated quantity: 1 tart (~8 servings)
   - Meal: Saturday Grand Dinner
   - Optional notes: "Grandma's recipe, nut-free"
3. Guest submits
4. System checks for duplicate item in same category for this meal
5. If duplicates exist, guest sees: "2 people are already bringing desserts in this category"
6. Contribution saved with status TENTATIVE
7. Organizer's dashboard shows: "Desserts — Tarte Tatin: Pierre, Marie, Sophie"

#### Edge Cases
- **Scenario**: Guest declares the exact same item name as another guest
  - **Expected**: Save the contribution; show guest the duplicate count only (not names); organizer sees both contributors

- **Scenario**: Two guests bring wine — total estimated servings exceeds need
  - **Expected**: System shows count warning to each ("2 people already bringing wine"); no blocking; organizer decides whether to adjust catering

- **Scenario**: Guest wants to update their contribution quantity
  - **Expected**: Allow edit before the event; updated quantity reflected immediately in organizer's dashboard

- **Scenario**: Catering is locked after guest declared a contribution
  - **Expected**: Contribution remains visible; shopping list already generated from locked snapshot subtracts known contributions

- **Scenario**: Guest with DECLINED status tries to declare a contribution
  - **Expected**: System rejects; only attending guests can contribute

#### Technical Notes
- Open contribution model: no exclusive slot; duplicates explicitly allowed
- A contribution in pieces requires whole portions per piece; show the calculated total portions. See BR-M-011.
- meal_contributions table: (meal_id, user_id, category, item_name, quantity, servings, unit, status, notes)
- Guest-facing duplicate check: `SELECT COUNT(DISTINCT user_id) WHERE item_name ILIKE ? AND meal_id = ?`
- Organizer view: full contributor names per item
- Contribution statuses: TENTATIVE → CONFIRMED → CANCELLED
- Contributions subtracted from shopping list quantities (E5-06)

#### Dependencies
- E5-01: Meal must exist
- E3-02: RSVP required (attending guests only)

---

### Story E5-05: Catering Auto-Lock at RSVP Deadline
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 3

**As the** system  
**I want to** automatically lock catering quantities when the RSVP deadline passes  
**So that** the organizer has a stable, immutable quantity snapshot to order from

#### Acceptance Criteria
1. **Given** the event RSVP deadline has passed  
   **When** the scheduled system job runs  
   **Then** all meals for that event transition to FINALIZED status and catering is locked

2. **Given** catering has been locked  
   **When** the snapshot is created  
   **Then** lockedQuantitiesSnapshot captures the current confirmed quantity calculations and cateringLockedAt is set to the RSVP deadline timestamp

3. **Given** catering is locked  
   **When** a LATE_RESPONSE RSVP is submitted afterward  
   **Then** the RSVP is accepted (status = LATE_RESPONSE) but lockedQuantitiesSnapshot is NOT updated

4. **Given** catering is locked  
   **When** anyone (guest or organizer) tries to modify catering items or quantities  
   **Then** the system rejects the modification and displays "Catering is locked"

5. **Given** the lock has been applied  
   **When** the system emits the domain event  
   **Then** a CateringOrderLocked event is published for each locked meal

#### Happy Path
1. RSVP deadline: June 29 at 23:59
2. June 30 at 00:00:01, system job fires
3. For each meal in the event:
   a. System calculates confirmed attendee counts (ACCEPTED + LATE_RESPONSE) at that instant
   b. System calculates quantity requirements per item using portion standards and age tiers
   c. System writes lockedQuantitiesSnapshot to meals table
   d. System sets cateringLockedAt = deadline timestamp
   e. Meal status → FINALIZED
   f. CateringOrderLocked domain event emitted
4. Organizer sees lock banner on all meals: "Catering locked on June 29 — quantities frozen"
5. Shopping list becomes available for generation (E5-06)

#### Edge Cases
- **Scenario**: System job fails to run at deadline
  - **Expected**: Retry mechanism fires; alert system admin; lock applied retroactively when job succeeds

- **Scenario**: Guest submits RSVP at 23:59:59 (one second before deadline)
  - **Expected**: RSVP counts as on-time; included in snapshot

- **Scenario**: Organizer tries to manually trigger the lock before deadline
  - **Expected**: No manual lock capability in MVP; lock is exclusively automatic

- **Scenario**: Event has multiple meals; some were already CANCELLED
  - **Expected**: Only non-cancelled meals are locked; CANCELLED meals unaffected

- **Scenario**: Late response guest submits after lock
  - **Expected**: RSVP accepted, status = LATE_RESPONSE, dashboard updated; snapshot unchanged

#### Technical Notes
- Lock is irreversible: CateringStatus transitions UNLOCKED → LOCKED only
- Scheduled job checks `event.rsvpDeadline < NOW()` and `meal.status NOT IN ('FINALIZED', 'COMPLETED', 'CANCELLED')`
- lockedQuantitiesSnapshot is a JSON column on meals; written once, never updated
- Quantity calculation uses age tiers: FREE tier = 0%, CHILD = 50%, ADULT = 100% of standard portions
- Both confirmed and with-buffer quantities stored in snapshot for organizer reference
- Domain event payload includes: mealId, eventId, lockedAt, triggeredBy="RsvpDeadlinePassed", confirmedAttendees, bufferAttendees, lockedQuantitiesSnapshot

#### Dependencies
- E5-01: Meals must exist
- E3-06: RSVP deadline mechanics
- E3-02: RSVP submissions (to know who is attending)

---

### Story E5-06: Generate Shopping List
**Status**: 🔴 Not Started  
**Priority**: High  
**Story Points**: 3

**As an** organizer  
**I want to** generate a printable or shareable shopping list from the locked catering snapshot  
**So that** I can place orders and purchase supplies manually without re-calculating quantities

#### Acceptance Criteria
1. **Given** catering is locked for a meal  
   **When** I click "Generate Shopping List"  
   **Then** the system produces a list based on lockedQuantitiesSnapshot — NOT live data

2. **Given** the shopping list is generated  
   **When** it is displayed  
   **Then** each row shows: item name, locked quantity, confirmed guest contributions, net quantity to order, and estimated cost

3. **Given** the shopping list is generated  
   **When** I export it  
   **Then** I can download it as a PDF or copy a shareable link

4. **Given** a late RSVP arrives after the lock  
   **When** I view the shopping list  
   **Then** the quantities remain unchanged (snapshot is immutable); a notice informs me of post-lock RSVPs

#### Happy Path
1. Catering is locked for "Saturday Grand Dinner"
2. Organizer opens the meal and clicks "Generate Shopping List"
3. System reads lockedQuantitiesSnapshot and all confirmed TENTATIVE/CONFIRMED contributions
4. Shopping list displayed per category:

   | Category | Item | Locked Qty | Contributions | Net Order | Est. Cost |
   |----------|------|-----------|---------------|-----------|-----------|
   | Mains | Grilled Salmon | 6 kg | 0 kg | 6 kg | €180 |
   | Mains | Vegetarian Lasagna | 3 portions | 0 | 3 portions | €45 |
   | Desserts | Chocolate Fondant | 30 units | 8 units (Tarte Tatin) | 22 units | €66 |
   | Drinks | Red Wine | 12 litres | 3 litres | 9 litres | €108 |

5. Summary footer: "Total est. cost: €399 — Contributions offset: €72"
6. Organizer clicks "Export PDF" → PDF downloads
7. Organizer clicks "Copy shareable link" → link to read-only web view

#### Edge Cases
- **Scenario**: Shopping list requested before catering is locked
  - **Expected**: Button disabled; message "Shopping list available after catering lock (RSVP deadline)"

- **Scenario**: Guest contribution is CANCELLED after shopping list is generated
  - **Expected**: Regenerate list to reflect updated contributions; net order quantity increases

- **Scenario**: Organizer generates the list multiple times
  - **Expected**: Always reads from immutable lockedQuantitiesSnapshot; contributions are live (can change)

- **Scenario**: Meal has no catering items (contributions only)
  - **Expected**: Shopping list shows "No catering items — fully covered by guest contributions" with the contribution list

- **Scenario**: All quantities are zero after contributions
  - **Expected**: Show items with 0 net order clearly; do not hide them

#### Technical Notes
- Shopping list always sourced from lockedQuantitiesSnapshot — never from live calculated fields
- Contributions subtracted: only TENTATIVE and CONFIRMED contributions count (not CANCELLED)
- Linked quantities convert between grams and kilograms; pieces convert to portions using the Guest's portions-per-piece value. Incomparable quantities remain visible, not subtracted (BR-M-011).
- Export formats: PDF (server-rendered) and shareable read-only link (token-based, no caterer API in MVP)
- Row format: `"[Item] — locked: [qty], contributions: [qty], order: [qty] — [cost]"`
- Dual-scenario figures (confirmed vs. with-buffer) from snapshot shown as reference in list header

#### Dependencies
- E5-05: Catering must be locked (lockedQuantitiesSnapshot must exist)
- E5-04: Guest contributions (subtracted from order quantities)

---

### Story E5-07: View Dietary Restrictions Summary
**Status**: 🔴 Not Started  
**Priority**: Medium  
**Story Points**: 2

**As an** organizer  
**I want to** view a summary of dietary restrictions across all attending guests  
**So that** I can ensure the catering menu and contributions adequately cover every guest's needs

#### Acceptance Criteria
1. **Given** guests have submitted RSVPs with dietary restrictions  
   **When** I view the dietary summary for an event or meal  
   **Then** I see restrictions grouped by type with attendee counts

2. **Given** I view the dietary summary  
   **When** a restriction type has no coverage in the current menu  
   **Then** the system highlights the gap with an alert

3. **Given** I view the dietary summary  
   **When** attendee counts change (new RSVP, late response)  
   **Then** the summary reflects the latest live data (dietary summary is NOT frozen at lock)

#### Happy Path
1. Organizer navigates to "Meals" → "Dietary Summary"
2. Summary shows per-event breakdown:

   | Restriction | Guest Count |
   |-------------|-------------|
   | Vegetarian | 8 |
   | Vegan | 3 |
   | Gluten-free | 5 |
   | Lactose intolerant | 2 |
   | Nut allergy | 1 |

3. Each restriction row links to the list of affected guests (names visible to organizer only)
4. System cross-references menu items' dietary_tags and highlights: "⚠️ Vegan: only 1 menu item tagged vegan — 3 guests need coverage"
5. Organizer can drill into a meal to see per-meal dietary breakdown

#### Edge Cases
- **Scenario**: No guests have dietary restrictions
  - **Expected**: Show empty state "No dietary restrictions reported by attending guests"

- **Scenario**: Guest changes dietary restrictions after catering lock
  - **Expected**: Dietary summary updates in real time; note shown to organizer "Restrictions updated after catering lock — review menu coverage"

- **Scenario**: Guest with nut allergy is attending but menu has no nut-free items
  - **Expected**: Alert displayed: "⚠️ Nut allergy: no nut-free menu items available"

- **Scenario**: Organizer wants to export the summary
  - **Expected**: Export as PDF or CSV alongside the shopping list

#### Technical Notes
- Dietary restrictions stored on User profile
- Summary computed from: `SELECT dietary_restrictions, COUNT(*) FROM users JOIN rsvps ... WHERE status IN ('ACCEPTED', 'LATE_RESPONSE', 'NO_RESPONSE')`
- Dual-scenario counts shown: confirmed count vs. with-buffer count per restriction
- Cross-reference against meal_menu_items.dietary_tags to detect coverage gaps
- Dietary summary is live data — not locked by catering lock

#### Dependencies
- E3-02: RSVP submission (dietary restrictions captured there or on User profile)
- E5-02: Menu items with dietary tags (for gap detection)

---

## Key Edge Cases (Cross-Story)

| Scenario | Behaviour |
|----------|-----------|
| Guest votes after RSVP deadline | Voting form disabled; read-only view only (E5-03) |
| Two guests bring identical item | Guest sees count only ("N people already bringing X"); organizer sees full names (E5-04) |
| Catering lock is triggered | Irreversible; lockedQuantitiesSnapshot is immutable; no organizer override exists (E5-05) |
| Shopping list generated | Always reads locked snapshot — never live quantities (E5-06) |
| All meal count displays | Always show both confirmed (ACCEPTED + LATE_RESPONSE) and with-buffer (+ NO_RESPONSE) scenarios simultaneously |
| Age tiers in quantities | FREE=0%, CHILD=50%, ADULT=100% of standard portions applied everywhere quantities are calculated |

---

## Epic Summary

**Total Stories**: 7  
**Total Story Points**: 20  
**Estimated Duration**: 3–4 sprints (2 weeks each)

### Priority Breakdown
- **High Priority**: 4 stories (E5-01, E5-02, E5-05, E5-06)
- **Medium Priority**: 3 stories (E5-03, E5-04, E5-07)

### Development Order (Recommended)
1. E5-01: Create meal schedule (foundation)
2. E5-02: Set up catering menu (enables voting)
3. E5-03: Guest votes on menu (guest-facing)
4. E5-04: Declare food contribution (guest-facing)
5. E5-05: Catering auto-lock at RSVP deadline (system action)
6. E5-06: Generate shopping list (post-lock organizer action)
7. E5-07: Dietary restrictions summary (organizer dashboard)

### Testing Strategy
- Unit tests for quantity calculation (age tiers, dual-scenario logic)
- Unit tests for lock immutability (snapshot must not change after lock)
- Integration tests for auto-lock triggered by RSVP deadline job
- Integration tests for shopping list subtraction (contributions vs. snapshot)
- E2E test: full flow — create meal → publish menu → guest votes → guest contributes → deadline passes → lock fires → shopping list generated
- Edge case tests: late RSVP does not alter snapshot; voting form disabled post-lock
