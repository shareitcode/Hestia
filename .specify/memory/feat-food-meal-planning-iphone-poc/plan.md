# Implementation Plan: Hestia iPhone POC — Food & Meal Planning

**Branch**: `feat/food-meal-planning/iphone-poc` | **Date**: 2026-12-22 | **Spec**: `.specify/memory/feat-food-meal-planning-iphone-poc/spec.md`  
**Input**: Approved feature specification in the repository-prescribed `.specify/memory/<feature>/` location.

## Summary

Deliver a mobile-first, static proof of concept for the Food & Meal Planning epic, with only the event/RSVP foundation needed to demonstrate it. Use semantic HTML, CSS, and dependency-free browser JavaScript modules; keep all mutable demo data in memory and restore seeded data on every page load. Provide Organizer/Guest switching on one phone and implement the full meal, menu, voting, contribution, dietary, dual-scenario, automatic lock, and shopping-list walkthrough. Publish only the app directory from this feature branch through a branch-filtered GitHub Pages Actions workflow; do not merge to `master` or `main`.

The POC is intentionally not an instance of Hestia's production Blazor/API architecture. It is an isolated static evaluation artifact, with no server, accounts, persistent storage, build step, or production integrations.

## Technical Context

**Language/Version**: HTML Living Standard, CSS, and browser JavaScript (ES modules; modern Safari on iPhone X)  
**Primary Dependencies**: None; use browser APIs only  
**Storage**: In-memory JavaScript state only; no local/session storage, cookies, IndexedDB, or backend  
**Testing**: Node.js built-in `node:test` for pure domain rules; manual iPhone X viewport and Safari walkthrough  
**Target Platform**: Static GitHub Pages site; iPhone X-sized Safari viewport (375 × 812 CSS px baseline)  
**Project Type**: Static, client-side web application / proof of concept  
**Performance Goals**: Initial app assets under 100 KB uncompressed, no external requests, and interactive controls responsive without perceptible delay on iPhone X  
**Constraints**: Public static hosting; session state resets on refresh; device clock is the only time source; deadline checks run while active and on open/resume; no horizontal scrolling in core workflows  
**Scale/Scope**: One event, a small seeded set of demo Guests/meals/menu items, one active browser session; seven user stories and no production services

### Decisions and known scope

- Implement the current domain defaults for age-weighted portions: FREE ages 0–5 = 0%, CHILD ages 6–11 = 50%, ADULT ages 12+ = 100%. Custom age-tier configuration, accommodation, cost management, identities, notifications, and cross-device behavior remain out of scope.
- Derive the late-RSVP cutoff as the end of the local calendar date `event.startDate - lateRsvpWindowDays`; the user confirmed responses are allowed through that date, inclusive.
- Reject event setup when that cutoff instant is not after the RSVP deadline. Require a known age for any attending `ACCEPTED` or `LATE_RESPONSE` Guest; unknown age is not silently treated as an adult.
- Keep both Confirmed and With-Buffer values visible together in every relevant summary, snapshot, and shopping-list view. Confirmed includes `ACCEPTED` and `LATE_RESPONSE`; With Buffer adds each `NO_RESPONSE` record as one adult for each meal, with no assumed extra guests or dietary needs.
- Treat the RSVP deadline instant as on time (`submittedAt <= deadline`). Once it passes, convert remaining `PENDING` Guests to `NO_RESPONSE` before calculating the With-Buffer snapshot. A catering lock becomes due only after the configured instant (`now > deadline`); it is evaluated while active and on `pageshow`, visibility return, and focus. There is no manual lock/unlock control. Once created, a session snapshot remains immutable, including if the device clock moves backward.
- Create one immutable snapshot for each non-cancelled meal, retaining both scenario quantities and the configured deadline as `lockedAt`; record the actual observation time separately for delayed resume/catch-up. If the browser was inactive, the snapshot uses the in-memory values available at the first resumed check and does not claim a server-side lock at the exact deadline.
- Allow eligible contributions to update the shopping list's current net amounts after lock, while preserving the original locked quantities. Subtract only explicitly linked contributions with compatible units; show unmatched/incompatible contributions separately. Keep zero-net rows visible.
- Use an injected `now` parameter in pure deadline rules for deterministic tests; this is not a user-facing time-travel or manual-lock feature.
- Use a relative seeded demo date/deadline so the seed is useful on fresh sessions, with the deadline at the end of the current local date; include varied seeded statuses, ages, meal attendance, dietary details, menus, votes, and contributions. The Organizer selects a date, never a deadline time; selecting a past date triggers the automatic lock. The seed contains fictional records only.
- Allow contributions from `ACCEPTED` and `LATE_RESPONSE` Guests only; a `NO_RESPONSE` Guest must first complete an eligible late response. Keep age-tier defaults fixed in the POC and disclose custom tier settings as unsupported.

## Constitution Check

*Gate: evaluated before research and again after design.*

| Principle / gate | Assessment |
|---|---|
| I. Domain-First Development | **Pass.** Reuse the existing Event, RSVP/Guest, Meal, and Food domain entities and their BR/VR rules. The user-confirmed late-RSVP cutoff has been recorded in the Event and RSVP entity docs and aligned with the Epic 2 event-management story before implementation. |
| II. Spec-Before-Code | **Pass.** The feature spec is approved and clarification reported no blocking questions. No application code is part of this planning task. |
| III. Dual-Scenario Planning | **Pass.** Confirmed and With Buffer are always displayed together; no scenario toggle. |
| IV. Collaborative Domain Decisions | **Pass.** The user confirmed the late-RSVP cutoff formula and the canonical MealType enum names; the affected Event/RSVP/Meal entity docs and Epic 2/Epic 5 stories were aligned before implementation planning. |
| V. Hard Invariants | **Pass.** Submitted RSVP data cannot be changed after deadline; catering locks automatically and snapshots are immutable; `LATE_RESPONSE` is first-ever and restricted to attendance/contributions, with no menu selection or voting. |
| VI. Production Technology Stack | **Scoped exception, justified.** The production stack remains Blazor WASM + ASP.NET Core API. This POC is explicitly static, one-device, non-persistent, and has no backend/integration requirement; adopting the production stack would add a build, dependencies, and services contrary to the approved POC constraints. Keep it isolated under `poc/` and do not treat it as a production architecture change. |
| Git conventions / requested publishing | **Pass.** Stay on `feat/food-meal-planning/iphone-poc`; do not push, change repository settings, or merge to `master`/`main`. Deployment will be prepared for this branch only and requires repository-admin setup. |

**Pre-research gate**: Pass with the scoped prototype exception and documented text conflicts; no unresolved technical unknowns block design.  
**Post-design gate**: Pass; the selected static structure preserves the scope boundaries and invariants above.

## Project Structure

### Documentation (this feature)

```text
.specify/memory/feat-food-meal-planning-iphone-poc/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── ui-contract.md
```

### Source Code (planned; not created by this planning task)

```text
poc/food-meal-planning-iphone-poc/
├── index.html                 # Semantic app shell, accessible landmarks and status regions
├── styles.css                 # Mobile-first design, touch targets, print rules
├── src/
│   ├── app.mjs                # In-memory session, rendering, role switch, lifecycle hooks
│   ├── domain.mjs             # Pure validation, attendance, quantity, lock and list rules
│   └── seed.mjs               # Fictional, relative-date seeded demo state
└── tests/
    └── domain.test.mjs        # Node built-in tests; no package/dependency setup

.github/workflows/
└── food-meal-planning-pages.yml  # Feature-branch-only Pages deployment workflow
```

**Structure Decision**: Keep the prototype in a self-contained `poc/food-meal-planning-iphone-poc/` directory, separate from the production source layout and existing DocFX documentation. The Pages workflow uploads only that static directory, avoiding a build and avoiding publishing unrelated repository content.

## Implementation Sequence

1. Add the semantic shell and responsive navigation for Organizer/Guest views, persistent scope disclosure, meal schedule, and shared in-memory session state.
2. Add the seeded demo and event setup foundation, RSVP submission/meal attendance, post-deadline immutability, and role switching. Reinitialize from seed on every page load.
3. Add meal scheduling and validation, categorized menu authoring/publication, guest-facing menu, votes/suggestions, contributions, dietary summaries, and both planning scenarios.
4. Add the automatic deadline evaluator and immutable per-meal snapshots. Check the deadline at short intervals while visible and on open/resume; ensure late catch-up captures the state available then. Derive shopping lists from locked scenario quantities plus currently eligible compatible contributions.
5. Add copy/print affordances and scope boundary; run focused rule tests and responsive manual checks.
6. Add a Pages workflow triggered by pushes to exactly `feat/food-meal-planning/iphone-poc`. Upload only the POC directory and deploy via the official Pages artifact actions. Do not add `workflow_dispatch`: GitHub requires a manually triggered workflow to exist on the default branch, which conflicts with the no-merge constraint. This produces no deployment until the repository Pages settings and permissions are enabled.

## Validation Plan

Run the dependency-free rule tests with:

```sh
node --test poc/food-meal-planning-iphone-poc/tests/*.test.mjs
```

The tests should cover event/meal date and MealType validation; rejection when the late-RSVP cutoff is not after the RSVP deadline; RSVP cutoff inclusivity and post-deadline immutability; required ages for attending RSVPs; first-ever late RSVP eligibility and restricted actions; automatic `PENDING`→`NO_RESPONSE` conversion; Confirmed/With-Buffer membership; age-weighted meal quantities; dietary counts; popularity threshold strictly greater than 60%; snapshot creation once, immutability, and backward-clock behavior; contribution compatibility/status filtering; and visible zero-net list rows.

Use the static server and manual check in `quickstart.md` to verify the event-to-shopping-list walkthrough at 375 × 812 CSS px, touch target size, no horizontal overflow, both scenarios simultaneously visible, role switching, copy/print, refresh reset, inactive-tab catch-up, and absence of a manual lock/unlock action. Validate the Pages workflow syntax and branch filter before enabling deployment; verify the deployed URL and iPhone Safari behavior only after repository settings are configured.

## Complexity Tracking

| Scoped exception | Why needed | Simpler alternative rejected because |
|---|---|---|
| Static browser prototype rather than production Blazor/API stack | The approved scope requires a public, fast, one-phone POC with volatile data and no backend. | Reusing Blazor/API would add .NET build/configuration, backend/hosting, persistence/auth concerns, and dependencies that provide no value to the demonstration. The exception stays isolated to this POC. |
