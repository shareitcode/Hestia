---
description: Write a new user story for Hestia and add it to the correct epic file.
---

Write a new user story for Hestia based on the description below.

## Story to write

$SELECTION

---

## Rules

### Before writing

1. Read the target epic file in `docs/user-stories/` to find the next available story ID and understand the epic's scope
2. Read `docs/domain/entities/` for the relevant aggregate — ensure every entity, attribute, and status name used matches the domain model exactly
3. Read `docs/domain/event-storming-workshop.md` — reference the domain events and commands that the story triggers
4. Check `docs/domain/README.md` for ubiquitous language terms

### Story ID format

`E<epic-number>-<NN>` — two-digit zero-padded, continuing from the last story in the epic.

| Epic | File | Prefix |
|------|------|--------|
| 1 — User Management | `epic-01-user-management.md` | E1 |
| 2 — Event Management | `epic-02-event-management.md` | E2 |
| 3 — RSVP & Attendance | `epic-03-rsvp-attendance.md` | E3 |
| 4 — Accommodation | `epic-04-accommodation.md` | E4 |
| 5 — Food & Meal Planning | `epic-05-food-meal-planning.md` | E5 |
| 6 — Cost Management | `epic-06-cost-management.md` | E6 |

### Mandatory structure

```markdown
### Story E<N>-<NN>: <Title>
**Status**: 🔴 Not Started
**Priority**: High | Medium | Low
**Story Points**: <fibonacci: 1 | 2 | 3 | 5 | 8 | 13>

**As an** <Organizer | Family Member | Guest>
**I want to** <action — one specific capability>
**So that** <outcome — concrete value delivered>

#### Acceptance Criteria
1. **Given** <precondition> **When** <action> **Then** <expected result>
2. ...

#### Happy Path
1. <Step-by-step numbered main success flow>

#### Edge Cases
- **Scenario**: <description> → **Expected**: <system behaviour>

#### Technical Notes
<Implementation hints, domain events triggered, business rules that apply (cite BR-X-NNN)>

#### Dependencies
- Depends on: E<N>-<NN> (or "None")
```

### INVEST checklist — verify before writing

- **Independent**: story can be developed without requiring another incomplete story
- **Negotiable**: scope is flexible, not a rigid contract
- **Valuable**: delivers standalone value to the named role
- **Estimable**: clear enough to size in story points
- **Small**: fits in one sprint; if > 8 pts, split it
- **Testable**: acceptance criteria are concrete and verifiable

### Role vocabulary — strict

Use **only** these roles in the "As an" line:
- `Organizer` — creates events, manages accommodation, views dashboards
- `Family Member` — RSVPs, books beds, votes on menu, declares contributions
- `Guest` — limited access; only if the story is specifically about a guest acting independently

Never use: "user", "attendee", "participant", "admin".

### Ubiquitous language — always use these exact terms

Organizer · Family Member · Guest (Direct / Proxy) · Cousinade · Confirmed attendance · Buffer attendance · Catering Lock · Late RSVP Window · Sleeping Spot · Catering Item · Guest Contribution · RSVP Deadline · No Response

### Hard business rules — acceptance criteria must respect these

- **Dual-scenario**: organizer views always show Confirmed + With-Buffer simultaneously — no toggle
- **RSVP deadline lock**: submitted RSVPs cannot be changed after deadline
- **LATE_RESPONSE**: attendance + contributions only, no menu selection
- **Hard capacity**: accommodation overbooking never allowed
- **Alcohol isolation**: only adult declared-drinkers pay; never children
- **No manual reminders**: only automated schedule; organizer cannot send ad-hoc

### After writing

Append the new story at the end of the `## User Stories` section in the target epic file — do not insert it between existing stories.
