# Hestia — Copilot Instructions

## Spec-Driven Development (Spec Kit)

This project uses [GitHub Spec Kit](https://github.github.com/spec-kit/). All feature work follows this workflow:

| Command | Purpose | When to use |
|---|---|---|
| `/speckit.constitution` | Update project principles | When core rules change |
| `/speckit.specify` | Create feature spec | Before planning any feature |
| `/speckit.clarify` | Resolve ambiguities | After spec, before plan |
| `/speckit.plan` | Generate technical plan | After spec is finalized |
| `/speckit.checklist` | Validate requirements | After plan, before tasks |
| `/speckit.tasks` | Break into tasks | After plan is approved |
| `/speckit.analyze` | Cross-artifact audit | After tasks, before implement |
| `/speckit.implement` | Execute implementation | Last step |

Constitution: `.specify/memory/constitution.md`  
Feature specs: `.specify/memory/<branch-name>/spec.md` (auto-detected by git branch)  
Scripts: `.specify/scripts/bash/`

---

## Project Status

Hestia is in the **planning & specification phase** — no source code exists yet. All work is documentation: domain modelling, event storming, and specifications. The technology stack has not been decided.

## Repository Layout

```
docs/
├── specifications/hestia-specification.md   # Full product specification
├── domain/
│   ├── event-storming-workshop.md           # Master workshop doc (domain events, commands, policies, hot spots)
│   ├── entities/                            # One file per aggregate/entity
│   ├── enums.md                             # All enumerations with business logic
│   ├── value-objects.md                     # Immutable value types
│   └── README.md                            # Glossary + bounded context overview
├── user-stories/                            # Stories organised by epic
├── CONTRIBUTING.md                          # Git and documentation conventions
└── PROJECT_NOTES.md                         # Key design decisions
```

`src/`, `tests/`, `config/` are empty placeholders; `assets/` contains only folder scaffolding.

## Domain Architecture

Hestia uses **Domain-Driven Design**. The root aggregate is `Event`; all other aggregates (RSVP, Accommodation, Meal, Expense, Guest) are owned by it.

**Five bounded contexts** (see `docs/domain/README.md` for context map):
1. Event Organisation — lifecycle management
2. RSVP & Attendance — invitations, responses, reminders
3. Accommodation — multi-house bed booking (night-by-night)
4. Food & Meal — catering voting, contributions, shopping lists
5. Cost Management — expense tracking, cost splitting

**Ubiquitous language** (always use these terms, not synonyms):
- **Organizer** — user who creates/manages the event
- **Family Member** — invited user who RSVPs for themselves and their guests
- **Guest** — person added by a family member (Direct: has email, submits own RSVP; Proxy: host submits on their behalf)
- **Cousinade** — the family reunion event itself
- **Confirmed attendance** — ACCEPTED + LATE_RESPONSE statuses
- **Buffer attendance** — Confirmed + NO_RESPONSE (used for worst-case planning)
- **Catering Lock** — automatic freeze of meal quantities at RSVP deadline
- **Late RSVP Window** — organizer-configurable window (days before event) in which NO_RESPONSE guests may still submit a limited first-time RSVP

## Critical Business Rules

These are non-obvious and easy to get wrong:

- **Dual scenario planning** — every planning view (accommodation, food, costs) always shows **both** scenarios side-by-side: *Confirmed only* and *With buffer (+ NO_RESPONSE)*. There is no toggle or default.
- **LATE_RESPONSE ≠ a late edit** — it's the *first-ever* RSVP submitted by a previously NO_RESPONSE guest, post-deadline. Already-submitted RSVPs are locked at the deadline with no override. Late submissions are limited to attendance + contributions only (no catering menu selection).
- **Hard accommodation capacity** — overbooking is never allowed; no override exists for any role.
- **Host + organizer notification** — whenever a bed is booked *or* cancelled (any booking mode), both `houses.host_user_id` and `events.organizer_id` are notified via in-app + email with full details.
- **Catering lock is automatic** — triggered at the RSVP deadline. The `lockedQuantitiesSnapshot` on `Meal` is immutable after lock; LATE_RESPONSE changes do not update it.
- **Guest status follows host** — if a family member DECLINES, all their guests are auto-DECLINED. If they re-accept after declining, guests reset to PENDING (previous status is not restored).
- **Alcohol costs** — always tracked separately; only adults who declared themselves drinkers pay alcohol costs. Children are never charged for alcohol regardless of tier config.
- **Reminder cap** — global (application-level), not per-event. Users can opt out; organizer can override with an urgent flag.

## Event Storming Workshop Process

When working on domain modelling with the user:

- **Copilot = presenter/facilitator**, user = business expert
- **Never resolve a hot spot without explicit user confirmation** — use `ask_user` and ask one question at a time
- Scribe domain decisions immediately after confirmation (one commit per hot spot)
- Hot spots are tracked in `docs/domain/event-storming-workshop.md` — marked 🔴 (open) or ✅ (resolved)
- After resolving hot spots, update the affected entity file(s) in `docs/domain/entities/`

## Git Conventions

From `docs/CONTRIBUTING.md` — **trunk-based development**:

- `master` is always releasable; short-lived feature branches, rebased (no merge commits)
- **Branch naming**: `type/[scope/][story-id/]short-description` — lowercase, hyphens
  - e.g. `feat/rsvp/E3-02/deadline-lock`, `fix/accommodation/hard-capacity`, `docs/event-storming-hs-12`
- **Commit format**: `type[(scope)]: short description` — scope optional
  - Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`
  - English, imperative mood: `"add user entity"` not `"added user entity"`
  - Reference IDs (`E3-02`, `HS-5`) in **footer only**, never in subject line
- **No `Co-authored-by` trailers** — keep commit history author-only
- **Max 20 files per commit** — aim for 10 or fewer; split large changes into focused commits
- **Releases**: semver tags on `master` — `v1.0.0`

## Entity File Structure

Each file in `docs/domain/entities/` follows this pattern:
1. Overview
2. Attributes table (Name, Type, Required, Default, Constraints, Description)
3. States/Lifecycle + state machine diagram
4. Business Rules (BR-X-NNN format, e.g., `BR-A-002`)
5. Relationships
6. Calculated Fields
7. Validation Rules (VR-X-NNN format)
8. Domain Events (with JSON payloads)
9. JSON Examples
10. Implementation Notes (DB schema, queries)

When adding new business rules, continue the existing BR numbering sequence for that entity.

## Key Enums

Full definitions in `docs/domain/enums.md`. Critical ones:

- `RSVPStatus`: PENDING → ACCEPTED / DECLINED / NO_RESPONSE → LATE_RESPONSE
- `AttendeeType`: FREE (< 6 yrs, 0%) / CHILD (6–11, 50%) / ADULT (12+, 100%) — all thresholds organizer-configurable per event
- `CateringStatus`: UNLOCKED → LOCKED (automatic at RSVP deadline, irreversible)
- `BookingMode` on accommodations: OPEN (self-service) / ASSIGNED (organizer only) / HYBRID (either)
