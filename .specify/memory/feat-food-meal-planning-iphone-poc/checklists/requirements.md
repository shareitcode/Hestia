# Requirements Checklist: Hestia iPhone POC — Food & Meal Planning

**Purpose**: Unit tests for the completeness, clarity, traceability, measurability, and honesty of the feature requirements
**Created**: 2026-12-22
**Feature**: [spec.md](../spec.md) · [plan.md](../plan.md)

## Requirement Completeness

- [x] CHK001 Are contribution permissions explicitly defined for every RSVP state, including whether `NO_RESPONSE` Guests may declare contributions? [Gap, Spec §FR-010, §US3]
- [x] CHK002 Are custom age-tier settings consistently in or out of scope, with the POC fixed to default age tiers? [Conflict, Spec §US4 AC4, §FR-012, §Assumptions; Plan §Decisions and known scope]
- [x] CHK003 Are accessibility expectations specified for the iPhone workflows, including requirements beyond touch usability and horizontal overflow? [Gap, Spec §FR-022, §SC-006]

## Requirement Clarity

- [x] CHK004 Do the late-RSVP requirements consistently define first-ever eligibility, the `event start date - lateRsvpWindowDays` cutoff, acceptance through the end of that date, and the prohibition on voting/menu selection? [Clarity, Consistency, Spec §US1 AC4, §US3 AC6, §FR-005, §Assumptions]
- [x] CHK005 Is it explicit that the late-response cutoff uses the event's selected local time zone, while already-submitted on-time RSVPs remain immutable after the deadline? [Clarity, Spec §FR-005–FR-006, §Assumptions]
- [x] CHK006 Are the start/end conditions and measurement procedure for the “10 minutes or less” first-time walkthrough success criterion defined? [Measurability, Spec §SC-002]

## Requirement Consistency

- [x] CHK007 Do the requirements and plan distinguish an on-time RSVP submitted at the exact deadline from a late RSVP, without conflating late first responses with edits to prior responses? [Consistency, Spec §US1 AC2, AC4–AC5, §US5 AC2, §FR-005–FR-006; Plan §Decisions and known scope]
- [x] CHK008 Are “eligible Guest” contribution rules consistent across the RSVP-status requirements, contribution scenarios, and shopping-list rules? [Consistency, Spec §US3 AC4–AC6, §FR-009–FR-010, §US6 AC4]

## Acceptance Criteria Quality

- [x] CHK009 Do the success criteria identify the validation scenarios and objective pass conditions behind “all specified validation scenarios” and “consistently,” especially for scenario membership and deadline locks? [Measurability, Spec §SC-003–SC-005]
- [x] CHK010 Is the iPhone X viewport and browser baseline stated consistently in the requirements and success criteria, rather than relying only on the plan's 375 × 812 CSS-pixel target? [Clarity, Measurability, Spec §FR-020, §SC-001, §SC-006; Plan §Technical Context]

## Scenario Coverage

- [x] CHK011 Are primary, alternate, exception, and recovery requirements traceable from each functional requirement to relevant acceptance scenarios and measurable success criteria? [Traceability, Spec §FR-001–FR-022, §US1–US7, §SC-001–SC-007]
- [x] CHK012 Are requirements for delayed deadline observation explicit about the absence of a server-side/background lock, the next-open/resume evaluation, and the in-session data used for the snapshot? [Coverage, Clarity, Spec §US5 AC3, AC6, §Assumptions; Plan §Decisions and known scope]

## Edge Case Coverage

- [x] CHK013 Are contribution eligibility and list treatment clear for declined/no-response Guests, cancelled or tentative contributions, and incompatible or unmatched units? [Coverage, Spec §US3 AC4–AC6, §US6 AC4–AC6, §FR-010, §FR-017]
- [x] CHK014 Are refresh-reset and backward-device-clock outcomes described consistently with session-only storage and irreversible snapshots? [Consistency, Edge Case, Spec §FR-002, §US5 AC3, §Edge Cases, §Assumptions]

## Non-Functional Requirements

- [x] CHK015 Are the static POC's limitations—volatile demo data, no cross-device synchronization, no server-side scheduling, and no real integrations—required to be disclosed where users assess supported functionality? [Completeness, Clarity, Spec §US7 AC1–AC3, §FR-019, §Assumptions, §Out of Scope; Plan §Summary]
- [x] CHK016 Are the no-horizontal-scroll and touch-usability requirements measurable at an agreed viewport/browser baseline for every core workflow? [Measurability, Spec §FR-020, §SC-006; Plan §Technical Context]

## Dependencies & Assumptions

- [x] CHK017 Does the spec distinguish a deployment workflow being planned from a POC actually being published, and state the Pages configuration/permissions prerequisite and its owner or release gate before SC-001 is considered achievable? [Gap, Dependency, Spec §FR-001, §FR-021, §SC-001, §US7 AC4–AC5; Plan §Summary, §Implementation Sequence]

## Ambiguities & Conflicts

- [x] CHK018 Is the deployment meaning of “directly from the feature branch” unambiguous when the plan proposes a feature-branch-triggered Pages artifact workflow, and are source limitations or configuration blockers handled without a default-branch merge? [Ambiguity, Consistency, Spec §FR-021, §US7 AC4–AC5; Plan §Decisions and known scope, §Implementation Sequence]
- [x] CHK019 Does the deadline-lock behavior preserve a first-ever eligible `NO_RESPONSE`→`LATE_RESPONSE` after lock while freezing only previously submitted RSVP data and blocking voting/menu selection? [Consistency, Spec §US1 AC4–AC5, §US3 AC6, §US5 AC1/AC4, §FR-005–FR-006, §FR-015–FR-016; Tasks T018]
- [x] CHK020 Is event creation rejected when the end-of-day late-RSVP cutoff is on or before the RSVP deadline, and is that boundary tested? [Coverage, Spec §US1 AC1, §FR-004, §Edge Cases, §SC-004; Tasks T004–T005]
- [x] CHK021 Is unknown age handled explicitly for attending responses without inventing an adult fallback, while retaining the specified one-adult rule for `NO_RESPONSE`? [Consistency, Spec §US1 AC2, §FR-004, §FR-012, §Edge Cases; Data Model §DemoGuest/RSVP]
- [x] CHK022 Are the MealType options consistently the user-confirmed domain enum values across spec, model, source stories, and validation tasks? [Consistency, Spec §US2 AC1, §FR-007; Data Model §Meal; Tasks T007–T008]
- [x] CHK023 Is workflow syntax/branch-filter validation completed before release setup, while live URL verification remains gated on branch push and admin Pages configuration? [Sequencing, Deployment, Plan §Validation Plan; Tasks T026–T027]
- [x] CHK024 Does the deadline evaluator transition non-responding `PENDING` Guests to `NO_RESPONSE` before calculating With Buffer and creating snapshots? [Coverage, Spec §US1 AC6, §US5 AC1, §FR-015–FR-016, §SC-004; Tasks T016–T017]

## Notes

- These items assess requirements text, not application behavior. Unchecked items are review questions; they are not implementation test cases.
- **No blocking gaps remain.** Contribution eligibility is explicit for each RSVP status; age-tier configuration is fixed to domain defaults; accessibility, timed walkthrough, mobile viewport, and meal-type validation criteria are measurable; the requirement-to-story-to-success-criterion map is included; POC limitations are visibly disclosed; and the Pages release gate is distinct from app implementation.
- **Passed checks**: All 24 checklist items. The user confirmed the late-RSVP cutoff and canonical MealType labels (`SNACK`, `LATE_NIGHT`); `LATE_RESPONSE` is limited to attendance/contributions and barred from menu selection/voting.
- The repository prerequisite script was attempted, but did not produce its JSON context because the current feature branch name is not in the script's required `001-feature-name` format. This checklist uses the feature path explicitly supplied for this run.
- This run updated the existing checklist rather than creating a duplicate.
