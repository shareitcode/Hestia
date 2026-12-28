# Feature Specification: Hestia iPhone POC — Food & Meal Planning

**Feature Branch**: `feat/food-meal-planning/iphone-poc`  
**Created**: 2026-12-22  
**Status**: Approved scope  
**Input**: User description: Create a static, iPhone-accessible proof of concept for Hestia's Food & Meal Planning epic, with only the event creation and RSVP foundation needed to demonstrate it.

**UI navigation**: Organizer and Guest use a menu for separate in-app pages in the same in-memory session. Organizer: Event setup, Meals & menus, Attendance & dietary, Shopping lists; Guest: RSVP, Dietary, Menus & voting, Contributions. Open one meal or menu at a time. Warn before discarding unsaved edits when navigating or changing role/Guest; automatic deadline locks remain effective without waiting for confirmation.

## User Scenarios & Testing

### User Story 1 — Create a Demo Event and Establish Attendance (Priority: P1)

The Organizer creates a Cousinade event with its dates, location, and RSVP deadline, then uses the same iPhone to switch between Organizer and Guest roles and record demo attendance. This provides the event, guest, and deadline context required for meal planning.

**Why this priority**: Meal scheduling and all subsequent food workflows depend on an event and attendance information.

**Independent Test**: From a clean demo session, create an event, switch to a Guest, submit an RSVP, and return to Organizer view to see the response and both attendance scenarios.

**Acceptance Scenarios**:

1. **Given** a fresh POC session, **When** the Organizer creates an event with a name, event dates, location, RSVP deadline, and late-RSVP window, **Then** the event is available for meal planning only if the late cutoff (`event start date - lateRsvpWindowDays`, through end of date) is later than the RSVP deadline.
2. **Given** a demo Guest with no response, **When** that Guest submits an on-time attending or declining response, **Then** the RSVP status is recorded and the Organizer can see the changed attendance; an attending response requires a known age for portion calculations, while a decline does not.
3. **Given** scheduled meals exist, **When** a demo Guest submits an on-time RSVP, **Then** they can indicate which meals they will attend and that information is available to meal planning.
4. **Given** a demo Guest with `NO_RESPONSE` after the deadline, **When** the Guest submits a first-ever Accept or Decline after the RSVP deadline and through the end of the inclusive cutoff date (`event start date - lateRsvpWindowDays`), **Then** the response is recorded as `LATE_RESPONSE` and counts in Confirmed; only meal-specific attendance affects meal quantities, and food contributions remain available.
5. **Given** an existing RSVP was submitted before the deadline, **When** the deadline passes, **Then** that RSVP cannot be edited by the Guest or Organizer.
6. **Given** a demo Guest is still `PENDING` when the RSVP deadline passes, **When** the POC observes the deadline, **Then** the status automatically becomes `NO_RESPONSE` and is included in With Buffer but not Confirmed.
7. **Given** an Organizer or Guest is using the POC, **When** they switch demo roles on the same phone, **Then** the view reflects the selected role while all demo changes remain in the same session.

---

### User Story 2 — Schedule Meals and Prepare a Catering Menu (Priority: P1)

The Organizer schedules meals within the event dates and prepares a menu for each meal, including item categories, quantities or portion assumptions, dietary tags, and allergen information. The Organizer publishes a menu so demo Guests can review it.

**Why this priority**: A schedule and published menu are the foundation for voting, meal-specific attendance, quantity estimates, and dietary review.

**Independent Test**: Create an event, add meals across its dates, add and publish menu items, and verify chronological schedule order and the menu details shown to a Guest.

**Acceptance Scenarios**:

1. **Given** an event has start and end dates, **When** the Organizer adds a meal within that date range with a name, valid meal type (`BREAKFAST`, `BRUNCH`, `LUNCH`, `SNACK`, `DINNER`, or `LATE_NIGHT`), and optional time or location, **Then** it appears in the schedule in chronological order.
2. **Given** the Organizer enters a meal date outside the event dates, **When** they try to save it, **Then** the POC rejects the date and explains the valid range.
3. **Given** a meal exists, **When** the Organizer adds menu items with a name, category, quantity or portion basis, and optional dietary/allergen details, **Then** those details are visible on the meal menu.
4. **Given** a menu has at least one item, **When** the Organizer publishes it, **Then** a Guest can view the menu and its dietary/allergen details.
5. **Given** a menu has no items, **When** the Organizer tries to publish it, **Then** publishing is prevented with an explanation.
6. **Given** the catering lock has occurred, **When** the Organizer tries to change the menu or its quantities, **Then** the change is refused and the locked state is explained.

---

### User Story 3 — Vote on Menu Items and Declare Food Contributions (Priority: P1)

An `ACCEPTED` Guest can vote on published menu items and declare food or drink they will bring. A `LATE_RESPONSE` Guest can declare contributions but cannot vote or select menu items. The Organizer can review vote totals and named contributions; Guests see duplicate-item counts without seeing other contributors' names.

**Why this priority**: Voting and contributions are core inputs to the catering decision and shopping list.

**Independent Test**: As an `ACCEPTED` Guest, submit and revise a vote before the lock and declare a contribution; verify that the Organizer sees vote totals and contributor names while another Guest sees only duplicate counts. Verify a `LATE_RESPONSE` Guest can declare a contribution but has no voting action.

**Acceptance Scenarios**:

1. **Given** a published menu is unlocked and the Guest has `ACCEPTED` status, **When** the Guest submits a `LIKE`, `DISLIKE`, `NEUTRAL`, or `NONE_OF_THESE` vote, **Then** the vote is included in the Organizer's menu summary.
2. **Given** a Guest has voted and the catering is still unlocked, **When** the Guest changes a vote, **Then** the latest vote replaces the earlier vote for that menu item.
3. **Given** a Guest selects `NONE_OF_THESE`, **When** they optionally add a suggestion, **Then** the suggestion is visible to the Organizer with the vote summary.
4. **Given** an `ACCEPTED` or `LATE_RESPONSE` Guest declares an item already declared by someone else, **When** the declaration is saved, **Then** the Guest sees a duplicate count but not contributor names, and the Organizer sees contributor names.
5. **Given** a Guest is `DECLINED`, **When** they try to vote or declare a contribution, **Then** the POC refuses the action.
6. **Given** a Guest is submitting a first-ever `LATE_RESPONSE`, **When** they open their available actions, **Then** menu voting and catering-menu selection are unavailable while attendance and food contributions remain available.
7. **Given** catering is locked, **When** any Guest attempts to vote, **Then** voting is unavailable and the POC explains that voting closed at the RSVP deadline.

---

### User Story 4 — Review Attendance Scenarios, Quantities, and Dietary Needs (Priority: P1)

The Organizer reviews meal attendance, catering quantities, and dietary restrictions before and after the catering lock. Every planning view presents Confirmed and With-Buffer values together.

**Why this priority**: The Organizer needs a reliable view of both likely attendance and uncertainty to make a suitable catering order.

**Independent Test**: Use demo RSVPs covering `ACCEPTED`, `LATE_RESPONSE`, `NO_RESPONSE`, and `DECLINED`; verify attendance and quantity calculations for each meal, and verify that dietary summaries show the applicable groups.

**Acceptance Scenarios**:

1. **Given** a planning view is displayed, **When** it shows attendance, quantity, or shopping-list scenario values, **Then** Confirmed and With Buffer are both visible at the same time and neither requires a toggle.
2. **Given** the POC calculates Confirmed attendance, **When** it counts eligible people, **Then** it includes `ACCEPTED` and `LATE_RESPONSE` only.
3. **Given** the POC calculates With Buffer attendance, **When** it counts eligible people, **Then** it includes all Confirmed people plus `NO_RESPONSE`; each `NO_RESPONSE` person is estimated as one adult with no assumed additional guests.
4. **Given** attendee ages and meal attendance are available, **When** the POC calculates food quantities, **Then** the displayed estimate uses the fixed domain defaults: FREE (under 6) contributes 0%, CHILD (ages 6–11) contributes 50%, and ADULT (age 12+) contributes 100% of an adult portion.
5. **Given** dietary restrictions have been provided, **When** the Organizer opens a meal's dietary summary, **Then** restriction counts are shown for Confirmed and With Buffer together, and the summary identifies menu coverage gaps where the available menu details allow that comparison.
6. **Given** menu vote totals are available, **When** the Organizer reviews quantity estimates, **Then** the POC shows vote proportions and identifies items where LIKE votes exceed 60% of votes cast as popular; the Organizer may adjust an item's planned quantity before lock.
7. **Given** a Guest's dietary information changes after the catering lock, **When** the Organizer reviews the summary, **Then** it reflects the current information and warns that the change occurred after lock; the quantity snapshot remains unchanged.
8. **Given** no `NO_RESPONSE` Guests exist, **When** the Organizer reviews a planning view, **Then** Confirmed and With-Buffer values are still both shown, with equal values.

---

### User Story 5 — Automatically Lock Catering and Use the Locked Snapshot (Priority: P1)

At the event's RSVP deadline, catering quantities are locked automatically. The Organizer then generates a shopping list based on the locked snapshot, not on later attendance or quantity changes.

**Why this priority**: The deadline lock preserves a stable order basis and is a defining business rule for Food & Meal Planning.

**Independent Test**: Set an upcoming demo deadline, add attendance, menu and contributions, allow the deadline to pass, and verify that lock occurs without an Organizer action, both scenarios are captured, and later changes do not alter the snapshot.

**Acceptance Scenarios**:

1. **Given** catering is unlocked and the RSVP deadline has not passed, **When** the deadline is observed, **Then** pending non-responding Guests become `NO_RESPONSE` and every non-cancelled meal locks automatically without requiring a manual lock action.
2. **Given** a response is submitted at or before the deadline, **When** the snapshot is formed, **Then** the response is treated as on time and is reflected in the appropriate scenario.
3. **Given** the deadline has passed, **When** the POC next evaluates the event's deadline, **Then** it creates one locked snapshot per non-cancelled meal from the in-session data then available, records the deadline as the lock time, and makes the lock irreversible for that demo session.
4. **Given** a catering snapshot exists, **When** a late RSVP or other post-lock change affects attendance, menu votes, or live quantities, **Then** the change does not revise or replace the snapshot.
5. **Given** the snapshot has been created, **When** the Organizer opens the shopping list, **Then** locked quantities—not live recalculations—are the basis for the list, and Confirmed and With-Buffer quantities remain visible together.
6. **Given** the deadline has passed while the page was not open or was inactive, **When** the POC is next opened or resumed, **Then** it evaluates the deadline and locks automatically if due; there is no manual early-lock or unlock action.

---

### User Story 6 — Generate and Use a Shopping List (Priority: P1)

The Organizer turns the locked snapshot into a practical shopping list, with active food contributions accounted for and both attendance scenarios visible. The list can be read, copied, or printed from the iPhone.

**Why this priority**: A useful order list is the primary outcome of the food-planning workflow.

**Independent Test**: After lock, generate a list and verify the locked quantity, active contributions, net order amount, and both scenarios; cancel a contribution and verify that a newly viewed list reflects the current eligible contribution without changing the locked quantity.

**Acceptance Scenarios**:

1. **Given** catering is not locked, **When** the Organizer tries to open a shopping list, **Then** the list is unavailable and the POC explains that it becomes available after the RSVP deadline lock.
2. **Given** catering is locked, **When** the Organizer opens a meal's shopping list, **Then** the list is derived from the locked snapshot and shows each item, its locked quantity, eligible contributions, and net amount to order.
3. **Given** the shopping list is displayed, **When** the Organizer reviews it, **Then** Confirmed and With-Buffer quantities are both visible together; items with zero net order remain visible as zero.
4. **Given** a contribution is `TENTATIVE` or `CONFIRMED`, **When** the shopping list is calculated, **Then** a compatible contribution is included in the contribution total; `CANCELLED` contributions are excluded.
5. **Given** a contribution changes or is cancelled after lock, **When** the Organizer views the list again, **Then** the list reflects the current eligible contributions while retaining the original locked quantities.
6. **Given** a meal has no catering items or contributions cover the full order, **When** the Organizer opens the list, **Then** the POC presents a clear empty/covered state or zero net quantities without hiding the meal.
7. **Given** a shopping list is displayed on the iPhone, **When** the Organizer chooses to use it outside the POC, **Then** its contents can be copied or printed from the page; the POC does not promise a persistent share link or an actual caterer order.

---

### User Story 7 — Understand What the Prototype Supports (Priority: P1)

The iPhone user can readily distinguish the workflows demonstrated by the POC from areas that are not implemented.

**Why this priority**: This is an evaluation prototype; honest scope communication is necessary to assess it accurately.

**Independent Test**: Open the POC on an iPhone and locate the Works / Not yet supported explanation before or during a workflow.

**Acceptance Scenarios**:

1. **Given** the POC is open, **When** the user looks for scope information, **Then** a visible, plain-language Works / Not yet supported boundary is available.
2. **Given** the user reads the boundary, **When** they review the supported list, **Then** it includes event/RSVP demo foundations, meal scheduling, menu, voting, contributions, dietary visibility, deadline lock, quantities, and shopping list.
3. **Given** the user reads the unsupported list, **When** they review it, **Then** it clearly states that accommodation, cost management, real invitations or notifications, durable storage, cross-phone synchronization, server-side deadline processing, production authentication, actual catering orders, and caterer integrations are not supported.
4. **Given** the POC is published through GitHub Pages, **When** the Pages workflow runs, **Then** it is triggered only from the POC feature branch and publishes only the POC app artifact; the repository Pages source is GitHub Actions, and the feature is not merged into `master` or `main`.
5. **Given** repository settings or permissions prevent publication, **When** the deployment is reviewed, **Then** the POC remains on its feature branch, the required owner/admin setup is stated, and default-branch merging is not used as a fallback.
6. **Given** the POC is viewed in iPhone X Safari at a 375 × 812 CSS-pixel viewport, **When** the user completes each core workflow, **Then** all controls and both scenario values are usable without horizontal scrolling.

### Edge Cases

- Event end date precedes its start date, or the RSVP deadline is not before the event start: reject the invalid event details with a clear explanation.
- A meal falls outside the event date range: prevent saving it; two meals at the same time may be saved with an overlap warning.
- A menu is empty at publish time: prevent publishing and explain that at least one item is required.
- There are no meals, no menu items, no restrictions, or no contributions: show a useful empty state without fabricating data.
- A Guest declines after previously voting: exclude that Guest's votes from the Organizer's current totals; do not allow further voting or contributions while declined.
- `PENDING` or `NO_RESPONSE` Guests try to contribute directly: refuse the contribution; a `NO_RESPONSE` Guest must first submit an eligible first-ever `LATE_RESPONSE`.
- A `LATE_RESPONSE` Guest tries to vote or select a menu item: refuse the action; contribution declaration remains available within the contribution rules.
- The late-RSVP cutoff (`event start date - lateRsvpWindowDays`, through end of date) is on or before the RSVP deadline: reject the event setup because it would leave no valid late-response period.
- An attending `ACCEPTED` or `LATE_RESPONSE` Guest has no known age: require an age before accepting the attending response; a `NO_RESPONSE` person still counts as one adult by the buffer rule.
- A meal type is not one of the values defined in the domain `MealType` enum: reject it and show the available options.
- A late response is submitted after the cutoff date (`event start date - lateRsvpWindowDays`): refuse it and explain that the late-response period has closed.
- A menu item or meal is edited or removed while unlocked: warn about the effect on linked votes or contributions; after lock, refuse catering edits.
- A deadline passes while the page is inactive: evaluate and automatically lock on the next active check; never expose a manual lock control.
- The browser is refreshed: return to the clean seeded demo state and discard all changes and snapshots from the previous session. If the device time is already beyond the seed event's deadline, the POC evaluates that deadline and locks the new session automatically.
- The device clock moves backward after a lock: do not unlock or rewrite the already-created snapshot in the current session.
- Contributions use incompatible units or cannot be matched to a menu item: show them separately for Organizer review and do not silently subtract an incomparable quantity.
- A dietary need has no matching menu coverage: flag the gap; do not claim that a menu is safe or medically suitable based only on tags.
- A shopping list has zero net quantity after contributions: keep the item visible and show zero rather than omitting it.
- The user has no laptop or local development setup: the POC must be reachable and usable from the published page on the iPhone without local setup.

## Requirements

### Functional Requirements

- **FR-001**: The POC MUST be usable from an iPhone through a published, static web page without requiring laptop setup, local installation, or a native-app installation.
- **FR-002**: The POC MUST keep all event, RSVP, meal, menu, vote, contribution, dietary, calculation, and lock data in the active browser session only; refreshing the page MUST restore the clean demo state and discard session changes.
- **FR-003**: The POC MUST support a single-phone demonstration with Organizer and Guest role switching, and MUST NOT imply that role switching provides separate devices, accounts, or synchronized data.
- **FR-004**: The POC MUST support creating an event with the event details, RSVP deadline, and `lateRsvpWindowDays` needed to drive the food workflows, plus the minimal demo Guest and RSVP information needed to populate them. It MUST reject event setup if the end of `event start date - lateRsvpWindowDays` is not after the RSVP deadline. Every attending `ACCEPTED` or `LATE_RESPONSE` Guest MUST have a known age for portion calculations; a decline does not require age.
- **FR-005**: The POC MUST support on-time RSVP attendance and first-ever, post-deadline `LATE_RESPONSE` attendance through the inclusive cutoff date calculated as `event start date - lateRsvpWindowDays`. A late response MUST be restricted to attendance and food contributions; it MUST NOT allow menu selection or voting.
- **FR-006**: The POC MUST prevent changes to an already-submitted RSVP after the RSVP deadline, for both Guest and Organizer roles.
- **FR-007**: The POC MUST let the Organizer schedule meals within the event dates using only domain `MealType` values (`BREAKFAST`, `BRUNCH`, `LUNCH`, `SNACK`, `DINNER`, `LATE_NIGHT`), in chronological order, and provide meal-specific attendance for planning.
- **FR-008**: The POC MUST let the Organizer create and publish categorized menu items with quantity/portion information and dietary or allergen details, and MUST prevent publishing an empty menu.
- **FR-009**: The POC MUST let `ACCEPTED` Guests vote on published menu items using LIKE, DISLIKE, NEUTRAL, or NONE_OF_THESE; Guests may revise votes before lock, and the Organizer can review aggregated votes and suggestions. `LATE_RESPONSE` Guests cannot vote.
- **FR-010**: The POC MUST let `ACCEPTED` and `LATE_RESPONSE` Guests declare, edit, and cancel their own food contributions. `PENDING`, `DECLINED`, and `NO_RESPONSE` Guests MUST NOT contribute directly; a `NO_RESPONSE` Guest must first submit an eligible first-ever `LATE_RESPONSE`. Guest views MUST show duplicate counts without disclosing other contributors' names; the Organizer can see contributor names.
- **FR-011**: The POC MUST display Confirmed (`ACCEPTED` + `LATE_RESPONSE`) and With Buffer (Confirmed + `NO_RESPONSE`) simultaneously in every relevant attendance, meal quantity, dietary-restriction count, lock-snapshot, and shopping-list view. It MUST NOT provide a scenario toggle in place of simultaneous display.
- **FR-012**: For With-Buffer calculations, each `NO_RESPONSE` person MUST be treated as one adult with no assumed additional guests. Quantity estimates MUST use the fixed domain defaults: FREE under age 6 = 0%, CHILD ages 6–11 = 50%, and ADULT age 12 or above = 100% of an adult portion. Attending `ACCEPTED` and `LATE_RESPONSE` Guests MUST have a known age; custom event tier settings are out of scope.
- **FR-013**: The POC MUST show vote proportions and identify an item as popular when LIKE votes exceed 60% of votes cast for that item. The Organizer MUST be able to adjust the planned quantity before lock; the POC MUST NOT infer an undocumented automatic quantity increase from popularity.
- **FR-014**: The POC MUST provide a live dietary-restriction summary for relevant attendees, surface identifiable coverage gaps where menu information permits, and distinguish updates made after catering lock.
- **FR-015**: When the RSVP deadline has passed, the POC MUST automatically transition non-responding `PENDING` Guests to `NO_RESPONSE` and lock catering without a manual lock control. It MUST evaluate the deadline while active and on opening or resuming after inactivity.
- **FR-016**: At lock, after pending Guests become `NO_RESPONSE`, the POC MUST create a per-meal immutable snapshot for each non-cancelled meal, preserving both Confirmed and With-Buffer quantities. RSVP, vote, contribution, dietary, or other post-lock changes MUST NOT revise that snapshot.
- **FR-017**: The POC MUST provide a shopping list only after lock. The list MUST use the locked snapshot as its quantity basis, show both scenarios, and identify eligible contributions and net order amounts. Later contribution changes may affect the displayed contribution/net amounts but MUST NOT change the snapshot.
- **FR-018**: The POC MUST provide a way to copy or print the shopping list from the iPhone, without promising persistent sharing, durable storage, or a caterer integration.
- **FR-019**: The POC MUST visibly present a plain-language Works / Not yet supported boundary that accurately describes volatile data, no cross-device sync, no server-side deadline processing, and all other available workflows and exclusions.
- **FR-020**: The POC MUST be mobile-first and usable with touch in iPhone X Safari at 375 × 812 CSS pixels, with no horizontal scrolling required for core workflows or the two-scenario comparisons.
- **FR-021**: The POC MUST NOT be merged into `master` or `main` for deployment. A GitHub Actions Pages workflow MUST deploy only on pushes to `feat/food-meal-planning/iphone-poc` and publish only the POC app artifact; deployment requires repository Pages configuration and permissions for that branch. It MUST NOT require `workflow_dispatch`, which requires the workflow file to exist on the default branch.
- **FR-022**: Core controls MUST be at least 44 × 44 CSS pixels, have accessible labels, expose validation/status updates to assistive technology, and provide visible keyboard focus.
- **FR-023**: Menu items and contributions MUST use an explicitly selected unit from kilograms, grams, litres, pieces and portions. Entered pieces and portions are whole numbers; age-weighted results may be fractional. Every pieces contribution requires whole portions per piece, and the total is displayed immediately. Linked eligible contributions convert between grams and kilograms, or from pieces to portions using that total; incomparable quantities remain visible without subtraction. Product-specific weight-to-portion standards are deferred.

### Key Entities

- **Event**: The Cousinade's name, date range, location, RSVP deadline, late-response window, and age-tier assumptions needed to drive the demonstration.
- **Demo Guest and RSVP**: A demonstration participant, their attendance status, meal attendance, age or age tier, dietary details, and whether a late response is eligible.
- **Meal**: A scheduled event meal with meal type, date/time, attendance, menu, contribution and planning information, and lock status.
- **Menu Item**: A catering option associated with a meal, with category, quantity/portion basis, dietary tags, allergen details, and vote totals.
- **Menu Vote**: A Guest's current vote and optional suggestion for a menu item or category before lock.
- **Food Contribution**: A Guest's declared item, quantity/unit, meal, and active/cancelled status.
- **Catering Snapshot**: The immutable, deadline-created record of Confirmed and With-Buffer quantities for a meal.
- **Shopping List**: A view derived from a meal's locked snapshot and current eligible contributions, including the net amount to order.
- **Dietary Summary**: A live aggregation of relevant Guests' dietary restrictions and visible menu coverage gaps.

### Assumptions

- The POC starts with a small seeded demonstration dataset so the user can explore scenarios immediately; the Organizer can create or edit the event and demo data needed for a walkthrough. The seed deadline is the end of the current local date. To try the automatic lock immediately, select a past deadline date.
- The event's selected local time zone is the time zone used to interpret and display its RSVP deadline and late-RSVP cutoff. The device clock is the only time source available to this static, single-device demonstration.
- The Organizer selects only a deadline date; the POC stores the end of that local calendar date as the deadline timestamp, so responses remain on time throughout the selected date. The POC uses the device's local time zone.
- The late-RSVP cutoff date is `event start date - lateRsvpWindowDays` calendar days; first-time late responses are accepted after the RSVP deadline through the end of that date, inclusive.
- The deadline is on time through its exact configured instant. Lock becomes due once the device time is later than that instant.
- Since a static page has no continuously running background process, an automatic lock occurs while the page is active when the deadline is observed, or on the next open/resume after the deadline. The snapshot is created from the in-memory data then available; the POC does not claim a server-side lock at the exact instant while the page is closed.
- Automatic catch-up does not add a domain override: there is no Organizer action to force, delay, or reverse a lock. Once locked, the snapshot is immutable for that session. A page refresh is a new clean demo session, not an edit or unlock of the previous session.
- Default age tiers follow the domain defaults: FREE under 6, CHILD ages 6–11 at 50%, and ADULT age 12 or above at 100%. Custom per-event age-tier configuration is outside this POC.
- For the POC, invitations, identity, and notifications are represented only as demo roles and records; no real invitations or messages are sent.
- Contribution quantities are subtracted only where item and units can be compared; otherwise they remain visible for Organizer review and are not silently netted.
- Domain documentation says items with more than 60% positive votes should receive larger quantities, but does not define the size of that increase. The POC flags popular items and allows the Organizer to adjust the planned quantity rather than inventing a multiplier.
- Dietary tags support visibility and matching only; they do not constitute a medical safety guarantee.
- Publishing requires an authorized user to push the POC branch and a repository administrator to enable GitHub Pages with GitHub Actions and allow deployments from that branch. These are release prerequisites, not proof that the app is already live; the POC must never be merged into `master` or `main` as a fallback.

### Out of Scope

- Accommodation planning and booking.
- Cost management, expense splitting, payments, and general event budgeting. A meal item's estimated cost may be shown in its shopping-list row when entered, but this does not add cost-management workflows.
- Real accounts, authentication, invitation delivery, email/SMS/push notifications, or production permissions.
- Cross-phone synchronization, collaboration, or persistent data; all demo changes reset on refresh.
- Custom age-tier thresholds or child-portion percentages.
- Durable or persistent share links, server-side scheduling, actual catering orders, or integrations with caterers.
- Areas of Hestia outside the Food & Meal Planning epic and the event/RSVP foundation stated above.

### Accessibility

- Every form control and action MUST have a programmatic label; status changes and validation errors MUST be announced to assistive technology.
- Core touch controls MUST be at least 44 × 44 CSS pixels, with visible keyboard focus for external-keyboard use.

### Source Documents

- `.specify/memory/constitution.md` — technology-agnostic specification principle, dual-scenario rule, and deadline/LATE_RESPONSE invariants.
- `docs/user-stories/epic-02-event-management.md` — event creation foundation and event date/deadline validation.
- `docs/user-stories/epic-03-rsvp-attendance.md` — RSVP, attendance scenarios, and late RSVP scope.
- `docs/user-stories/epic-05-food-meal-planning.md` — meal schedule, catering menu, voting, contributions, deadline lock, shopping list, and dietary summary.
- `docs/domain/entities/event.md`, `docs/domain/entities/rsvp.md`, `docs/domain/entities/meal.md`, and `docs/domain/enums.md` — domain entities, status rules, quantity assumptions, and lock invariants.

## Success Criteria

### Measurable Outcomes

- **SC-001**: After an authorized user pushes the feature branch and a repository administrator enables GitHub Pages with GitHub Actions and branch deployment permission, an iPhone X user can open the live POC without laptop setup, local installation, or a native-app install. Until those prerequisites are met, publication is not considered complete.
- **SC-002**: A first-time tester can use the seeded event to configure a meal and menu, submit an RSVP/contribution, and view the automatically unlocked shopping list by selecting a past deadline date; no device-clock adjustment or manual lock action is used.
- **SC-003**: For test fixtures containing `ACCEPTED`, `LATE_RESPONSE`, `NO_RESPONSE`, and `DECLINED` records, every relevant view shows both scenarios simultaneously; Confirmed counts only `ACCEPTED`/`LATE_RESPONSE`, With Buffer adds each `NO_RESPONSE` once, and `DECLINED` is excluded.
- **SC-004**: With a controlled clock, no snapshot exists at or before the RSVP deadline; after the deadline is observed, each pending non-responding Guest becomes `NO_RESPONSE`, exactly one snapshot exists per non-cancelled meal, no manual lock control is present, and RSVP/menu/contribution/dietary/clock changes do not mutate that snapshot. Events whose late cutoff is not after the RSVP deadline are rejected.
- **SC-005**: For every shopping-list test row, each scenario's net amount equals `max(0, locked quantity - compatible TENTATIVE/CONFIRMED contributions)`; cancelled or incompatible contributions are not subtracted and zero-net rows remain visible.
- **SC-006**: At 375 × 812 CSS pixels in iPhone X Safari, each core Organizer/Guest view has `scrollWidth <= clientWidth`; all actions are reachable by touch, and both scenarios are visible simultaneously.
- **SC-007**: Refreshing the page consistently starts a clean demo session, and the visible scope boundary accurately discloses that data does not persist or synchronize.

### Traceability

| Requirements | Acceptance coverage | Success criteria |
|---|---|---|
| FR-001–FR-003, FR-019, FR-021 | US1, US7 | SC-001, SC-007 |
| FR-004–FR-006 | US1 | SC-002, SC-004 |
| FR-007–FR-010 | US2, US3 | SC-002, SC-003 |
| FR-011–FR-014 | US4 | SC-003, SC-005 |
| FR-015–FR-016 | US5 | SC-004 |
| FR-017–FR-018 | US6 | SC-005, SC-006 |
| FR-023 | US2, US3, US6 | SC-002, SC-003, SC-005 |
| FR-020, FR-022 | US7 | SC-006 |
