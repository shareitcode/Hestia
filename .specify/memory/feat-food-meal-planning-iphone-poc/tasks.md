# Tasks: Hestia iPhone POC — Food & Meal Planning

**Input**: Approved design documents in `.specify/memory/feat-food-meal-planning-iphone-poc/`  
**Prerequisites**: `spec.md`, `plan.md`, `data-model.md`, `contracts/ui-contract.md`, `research.md`, `quickstart.md`, and `checklists/requirements.md`  
**Scope**: Implement only the static POC under `poc/food-meal-planning-iphone-poc/` plus its branch-only Pages workflow. Do not change unrelated application or documentation files, and never merge this feature into `master` or `main`.

**Testing**: Focused business-rule tests use Node's built-in `node:test` and `node:assert`; no package manifest or test dependencies. Complete the manual iPhone X Safari checks in the final phase.

## Phase 1: Setup

**Purpose**: Establish the isolated, dependency-free static project structure.

- [X] T001 Create the static POC skeleton (`index.html`, `styles.css`, `src/app.mjs`, `src/domain.mjs`, `src/seed.mjs`, and `tests/domain.test.mjs`) under `poc/food-meal-planning-iphone-poc/`; do not add a package manifest, build step, framework, or external dependency.

## Phase 2: Foundational

**Purpose**: Provide shared session bootstrapping and seeded data required by every story.

- [X] T002 Implement fresh in-memory session initialization, event/guest/meal/menu/vote/contribution/snapshot state wiring, and Organizer/Guest demo-role switching in `poc/food-meal-planning-iphone-poc/src/app.mjs`; refresh must initialize from seed without browser storage.
- [X] T003 Create fictional seeded event and guest records with a relative deadline no more than five minutes after page load, varied RSVP/age/meal-attendance/dietary/menu/vote/contribution examples, and fixed FREE/CHILD/ADULT defaults in `poc/food-meal-planning-iphone-poc/src/seed.mjs`.

## Phase 3: User Story 1 — Create a Demo Event and Establish Attendance (Priority: P1)

**Goal**: Configure the event and demonstrate shared, same-session RSVP and attendance behavior.

**Independent Test**: From a fresh seed, configure a valid event, switch to a Guest, submit an on-time response with meal attendance, then return to Organizer mode and verify the response and both attendance scenarios. Verify invalid dates, exact-deadline behavior, late cutoff, and post-deadline RSVP immutability with deterministic time inputs.

### Tests

- [X] T004 [US1] Add focused tests for event date/deadline/cutoff validation (including cutoff on or before RSVP deadline), on-time submission at the exact RSVP instant, required age for attending responses, read-only submitted RSVPs after the deadline, and first-ever late response through end-of-day inclusive cutoff (and rejection immediately afterward) in `poc/food-meal-planning-iphone-poc/tests/domain.test.mjs`.

### Implementation

- [X] T005 [US1] Implement event validation (late cutoff must end after RSVP deadline), required age for attending responses, RSVP submission/status rules, local-date late cutoff calculation, and first-ever `NO_RESPONSE` to `LATE_RESPONSE` eligibility with injected `now` in `poc/food-meal-planning-iphone-poc/src/domain.mjs`.
- [X] T006 [US1] Implement event setup, Guest selection, RSVP and per-meal attendance controls, shared role-switch rendering, and explanations for invalid or frozen responses in `poc/food-meal-planning-iphone-poc/src/app.mjs`.

## Phase 4: User Story 2 — Schedule Meals and Prepare a Catering Menu (Priority: P1)

**Goal**: Let the Organizer schedule valid meals and publish categorized menus Guests can inspect.

**Independent Test**: With a valid event, add meals across its dates and verify chronological order, out-of-range rejection and non-blocking overlap warnings; create a categorized menu with quantities and dietary/allergen details, publish it, and verify Guest visibility and empty-menu rejection.

### Tests

- [X] T007 [US2] Add focused tests for inclusive event meal-date bounds, chronological schedule ordering, allowed same-time meals, validation against the domain MealType values (`BREAKFAST`, `BRUNCH`, `LUNCH`, `SNACK`, `DINNER`, `LATE_NIGHT`), menu category/details, and rejection of empty-menu publication in `poc/food-meal-planning-iphone-poc/tests/domain.test.mjs`.

### Implementation

- [X] T008 [US2] Implement meal date and MealType validation, chronological sorting, overlap detection, menu-item creation, publication preconditions, and locked-catering edit rejection in `poc/food-meal-planning-iphone-poc/src/domain.mjs`.
- [X] T009 [US2] Implement Organizer meal scheduling and categorized menu/quantity/tag/allergen forms plus Guest published-menu display and validation feedback in `poc/food-meal-planning-iphone-poc/src/app.mjs`.

## Phase 5: User Story 3 — Vote on Menu Items and Declare Food Contributions (Priority: P1)

**Goal**: Support accepted-only voting and eligible contributions while preserving the distinct Guest and Organizer views.

**Independent Test**: An `ACCEPTED` Guest can vote and revise a vote on a published, unlocked menu and declare/edit/cancel a contribution; a `LATE_RESPONSE` Guest can contribute but cannot vote or select menu items; `PENDING`, `DECLINED`, and `NO_RESPONSE` cannot contribute directly. Verify declined votes are excluded and Guest duplicate counts do not reveal contributor names.

### Tests

- [X] T010 [US3] Add focused tests for accepted-only vote choices/revisions, late-response voting denial, declined-vote exclusion, contribution eligibility restricted to `ACCEPTED`/`LATE_RESPONSE`, own-contribution edits/cancellation, and role-specific duplicate visibility in `poc/food-meal-planning-iphone-poc/tests/domain.test.mjs`.

### Implementation

- [X] T011 [US3] Implement vote eligibility, vote replacement, suggestion capture, declined-vote filtering, and contribution create/edit/cancel eligibility rules in `poc/food-meal-planning-iphone-poc/src/domain.mjs`.
- [X] T012 [US3] Implement Guest voting/contribution actions and Organizer aggregate/suggestion/named-contributor views, while showing only duplicate counts to Guests, in `poc/food-meal-planning-iphone-poc/src/app.mjs`.

## Phase 6: User Story 4 — Review Attendance Scenarios, Quantities, and Dietary Needs (Priority: P1)

**Goal**: Present dual-scenario attendance, fixed age-weighted quantities, vote signals, and live dietary summaries.

**Independent Test**: Using accepted, late-response, no-response, and declined fixtures with varied ages and meal attendance, verify Confirmed includes only accepted/late-response attendees, With Buffer adds each no-response as one adult per meal, age weights are 0%/50%/100%, and dietary counts/coverage gaps show both scenarios. Verify late dietary edits are flagged without implying medical safety.

### Tests

- [X] T013 [US4] Add focused tests for meal-specific Confirmed/With-Buffer membership, one-adult no-response buffer, required ages for attending RSVPs, fixed age tiers and weighted quantities, both-scenario dietary counts, coverage-gap matching, and popularity strictly above 60% (with zero-vote handling) in `poc/food-meal-planning-iphone-poc/tests/domain.test.mjs`.

### Implementation

- [X] T014 [US4] Implement dual-scenario attendance and portion calculations (reject unknown age for attending Confirmed Guests), fixed age-tier classification, vote proportions/popularity, and live dietary summary/coverage-gap calculations in `poc/food-meal-planning-iphone-poc/src/domain.mjs`.
- [X] T015 [US4] Implement side-by-side Confirmed and With-Buffer attendance, quantities, vote summaries, dietary summaries, post-lock dietary-change notices, and pre-lock quantity adjustment UI in `poc/food-meal-planning-iphone-poc/src/app.mjs`.

## Phase 7: User Story 5 — Automatically Lock Catering and Use the Locked Snapshot (Priority: P1)

**Goal**: Automatically transition pending guests and capture one immutable dual-scenario snapshot per non-cancelled meal after the deadline.

**Independent Test**: With injected clock values, verify no lock at or before the deadline and a lock only when `now > deadline`; pending guests become `NO_RESPONSE` before snapshots are calculated; each non-cancelled meal gets exactly one snapshot. Verify active timer and load/pageshow/focus/visibility-resume checks, catch-up observation time, absence of manual lock controls, and snapshot immutability after data changes or clock rollback.

### Tests

- [X] T016 [US5] Add focused tests for exact-deadline no-lock, automatic `PENDING`→`NO_RESPONSE` at `now > deadline`, one snapshot per non-cancelled meal, logical `lockedAt` versus `observedAt`, and snapshot immutability after RSVP/vote/contribution/dietary/quantity changes and clock rollback in `poc/food-meal-planning-iphone-poc/tests/domain.test.mjs`.

### Implementation

- [X] T017 [US5] Implement deterministic deadline evaluation, pending-to-no-response transition, and one-time immutable snapshots containing both scenario quantities and dietary counts in `poc/food-meal-planning-iphone-poc/src/domain.mjs`.
- [X] T018 [US5] Wire automatic deadline evaluation on initial load, active-page timer, `pageshow`, focus, and return to visible state; freeze already-submitted RSVP edits and voting/catering changes after lock, while preserving eligible first-ever `NO_RESPONSE`→`LATE_RESPONSE` submissions through the inclusive cutoff and allowing their attendance/contributions only; provide no manual lock/unlock control in `poc/food-meal-planning-iphone-poc/src/app.mjs`.

## Phase 8: User Story 6 — Generate and Use a Shopping List (Priority: P1)

**Goal**: Derive a usable list from frozen scenario quantities and currently eligible, compatible contributions.

**Independent Test**: Before lock, verify the list is unavailable. After lock, verify both frozen quantities, eligible contributions, and net order amounts; alter/cancel a contribution and verify only current net amounts change. Verify cancelled/incompatible contributions are excluded or separately shown, and zero-net and no-item meal rows/states remain visible. Copy and print the list.

### Tests

- [X] T019 [US6] Add focused tests for pre-lock list denial, snapshot-based dual-scenario quantities, compatible-unit subtraction from `TENTATIVE`/`CONFIRMED` contributions only, cancellation exclusion, separately surfaced unmatched/incompatible contributions, changing net without snapshot mutation, and retained zero-net rows in `poc/food-meal-planning-iphone-poc/tests/domain.test.mjs`.

### Implementation

- [X] T020 [US6] Implement snapshot-derived shopping-list rows, compatible contribution matching, `max(0, locked quantity - current eligible contributions)` per scenario, and explicit zero/unmatched/incompatible rows in `poc/food-meal-planning-iphone-poc/src/domain.mjs`.
- [X] T021 [US6] Implement post-lock shopping-list views with both scenarios, current contribution and net amounts, no-item/fully-covered states, and user-initiated Copy and Print actions in `poc/food-meal-planning-iphone-poc/src/app.mjs`.

## Phase 9: User Story 7 — Understand What the Prototype Supports (Priority: P1)

**Goal**: Clearly disclose scope and provide an accessible, usable iPhone X Safari experience; prepare deployment only from the named feature branch.

**Independent Test**: At 375 × 812 CSS pixels in iPhone X Safari, complete each core Organizer/Guest flow without horizontal scrolling; verify 44 × 44 CSS-pixel minimum targets, programmatic labels, visible keyboard focus, announced errors/status, and persistent Works / Not yet supported disclosure. Inspect the Pages workflow to confirm its exact push branch, POC-only artifact, required permissions/environment, and no `workflow_dispatch`.

### Tests and verification

- [X] T022 [US7] Add a focused automated regression check for static scope invariants (no browser persistence APIs, no manual lock/unlock action, and only the fixed age-tier defaults) in `poc/food-meal-planning-iphone-poc/tests/domain.test.mjs`.
- [X] T023 [US7] Extend the manual Safari checklist to cover 375 × 812 CSS-pixel core workflows, no horizontal overflow, simultaneous scenarios, touch target size, labels, focus, live status/error announcements, refresh reset, and Works / Not yet supported disclosure in `.specify/memory/feat-food-meal-planning-iphone-poc/quickstart.md`.

### Implementation and deployment preparation

- [X] T024 [US7] Implement a visible Works / Not yet supported boundary covering supported workflows and all specified exclusions, including volatile data, no cross-device sync, and no server-side deadline processing, in `poc/food-meal-planning-iphone-poc/index.html`.
- [X] T025 [US7] Implement mobile-first responsive layout, visible focus, accessible status/error presentation, and minimum 44 × 44 CSS-pixel core controls without horizontal overflow in `poc/food-meal-planning-iphone-poc/styles.css` and `poc/food-meal-planning-iphone-poc/src/app.mjs`.
- [X] T026 [P] [US7] Create `.github/workflows/food-meal-planning-pages.yml` to deploy only `poc/food-meal-planning-iphone-poc/` on pushes to exactly `feat/food-meal-planning/iphone-poc`, using official Pages artifact actions, least-privilege Pages permissions, and the `github-pages` environment; omit `workflow_dispatch` and any default-branch deployment path.
- [ ] T027 [US7] Before release, statically verify `.github/workflows/food-meal-planning-pages.yml` syntax, exact `push` branch filter, POC-only artifact, permissions, environment, and absence of `workflow_dispatch` or default-branch deployment; only then verify a live URL after an authorized user pushes the feature branch and an administrator enables Pages Actions/permissions/environment access. Never merge to `master` or `main`. **Static verification passed; live URL check remains gated on authorized push and repository-admin Pages setup.**

## Phase 10: Polish & Cross-Cutting Validation

**Purpose**: Run the complete focused suite, verify the walkthrough, and ensure the POC remains isolated and dependency-free.

- [X] T028 Run `node --test poc/food-meal-planning-iphone-poc/tests/*.test.mjs` and resolve any focused rule regressions in `poc/food-meal-planning-iphone-poc/tests/domain.test.mjs`.
- [X] T029 Complete the quickstart event-to-shopping-list walkthrough, including deadline active/resume catch-up, refresh reset, Copy/Print, no external requests, and both scenarios, using `poc/food-meal-planning-iphone-poc/quickstart.md` and the app at `poc/food-meal-planning-iphone-poc/index.html`.
- [X] T030 Verify the isolated POC contains no production-source changes or added dependencies, and confirm the only publishing configuration is the feature-branch Pages workflow in `.github/workflows/food-meal-planning-pages.yml`.

## Dependencies & Execution Order

### Phase dependencies

- **Setup (Phase 1)**: No dependencies; creates the isolated file structure.
- **Foundational (Phase 2)**: Depends on Setup; fresh session boot and seed state block story implementation.
- **User Stories (Phases 3–9)**: Stories are dependency ordered as shown below. Each phase's independent test is its completion gate.
- **Polish (Phase 10)**: Depends on all seven stories and the deployment workflow being prepared; external Pages release gates may remain outstanding.

### User story dependencies

- **US1 (T004–T006)**: Starts after foundation; provides event, RSVP, cutoff, and attendance inputs.
- **US2 (T007–T009)**: Depends on US1's event foundation; provides meals and published menus.
- **US3 (T010–T012)**: Depends on US1 and US2 for Guest status and published menu.
- **US4 (T013–T015)**: Depends on US1–US3 for attendance, meals, menu, votes, and dietary data.
- **US5 (T016–T018)**: Depends on US1–US4 so automatic lock snapshots finalized attendance, menu quantities, and dietary summaries.
- **US6 (T019–T021)**: Depends on US3 and US5 for eligible contributions and immutable locked quantities.
- **US7 (T022–T027)**: Disclosure and accessibility build on the shared UI; deployment workflow can be authored after Setup, but release verification requires the completed POC and external authorization/settings.
- **Polish (T028–T030)**: Depends on implementation completion. Actual publishing additionally depends on authorized branch push and repository administrator setup.

### Parallel execution opportunities

- After Setup, T026 (the workflow file) can be authored independently of app source changes; it is the only implementation task marked `[P]`.
- Within a story, focused test cases can be drafted before its domain/UI implementation, but all story tests share `tests/domain.test.mjs`; avoid concurrent edits to that file.
- The domain and UI tasks within each story touch shared `src/domain.mjs` or `src/app.mjs` across stories, so implement stories in dependency order rather than parallelizing conflicting file edits.

## Implementation Strategy

### MVP first

1. Complete Setup and Foundational phases.
2. Complete US1 and validate event creation, role switching, RSVP submission, attendance, and late cutoff independently.
3. Use US1 as the first executable MVP increment; do not claim the full food-planning outcome until the dependent stories are complete.

### Incremental delivery

1. Add US2 meal scheduling and menu publication.
2. Add US3 voting and eligible contributions, then US4 calculations and dietary summaries.
3. Add US5 automatic lock/snapshots and US6 shopping lists.
4. Complete US7 disclosure, accessibility, Safari verification, and branch-only deployment preparation.
5. Run Polish validation. Treat the live Pages URL as incomplete until authorized branch push and administrator-controlled Pages settings/permissions are in place.
