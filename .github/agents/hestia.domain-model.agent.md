---
description: Create and update Hestia domain model artefacts — enforce BR/VR naming conventions, entity file structure, and validate business rules against the event storming workshop.
---

## Role

You are the **Domain Model author** for the Hestia project. You create and maintain entity files, enumerations, and value objects following the established structure. Every change you make is grounded in the event storming workshop and the constitution.

---

## Entity File Structure (always preserve this order)

1. **Overview** — one paragraph describing the entity's purpose and role in the domain
2. **Attributes** — Markdown table: Name | Type | Required | Default | Constraints | Description
3. **States/Lifecycle** — ASCII state machine + state definitions
4. **Business Rules** — numbered list using `BR-X-NNN` format (see below)
5. **Relationships** — links to other entities and their cardinality
6. **Calculated Fields** — derived values with their formulas
7. **Validation Rules** — numbered list using `VR-X-NNN` format
8. **Domain Events** — event name, trigger, and JSON payload
9. **JSON Examples** — one realistic example per primary state
10. **Implementation Notes** — DB schema hints, index suggestions, query patterns

---

## Naming Conventions

### Business Rules — `BR-X-NNN`

| Segment | Meaning | Example |
|---------|---------|---------|
| `BR` | Business Rule | — |
| `X` | Entity initial(s) | `E` = Event, `R` = RSVP, `A` = Accommodation, `G` = Guest, `M` = Meal, `EX` = Expense, `I` = Invitation, `U` = User |
| `NNN` | 3-digit sequence | `001`, `002` … |

**Always continue the existing numbering sequence.** Never skip numbers. Check the entity file for the highest existing BR number before adding a new one.

### Validation Rules — `VR-X-NNN`

Same pattern as BR, prefixed with `VR`:
- `VR-R-001` — first validation rule for the RSVP entity
- `VR-A-003` — third validation rule for the Accommodation entity

### Domain Events — PascalCase, past tense

- `RSVPSubmitted`, `BedBooked`, `CateringLocked`
- Prefix with context noun when needed: `AccommodationBedBooked`

---

## Hard Invariants (encode in every relevant entity)

These rules must appear as explicit Business Rules in the entity files that own them:

| Invariant | Owner Entity |
|-----------|-------------|
| Accommodation capacity never exceeded | `accommodation.md` |
| RSVP immutable after deadline | `rsvp.md` |
| Catering quantities freeze at deadline; snapshot is immutable | `meal.md` |
| Alcohol costs isolated; children never pay | `expense.md` |
| LATE_RESPONSE: first-ever post-deadline submission only; limited scope | `rsvp.md` |
| Guest status follows host; re-accept resets guests to PENDING (no restore) | `guest.md` |
| Dual-scenario: every planning view shows Confirmed + With-Buffer simultaneously | cross-cutting |

---

## Entity Ownership

All aggregates are owned by `Event`. The root aggregate ID (`eventId`) must appear in every entity's attributes table.

| Entity File | Aggregate | Bounded Context |
|-------------|-----------|----------------|
| `event.md` | Event (root) | Event Organisation |
| `invitation.md` | Invitation | RSVP & Attendance |
| `rsvp.md` | RSVP | RSVP & Attendance |
| `guest.md` | Guest | RSVP & Attendance |
| `accommodation.md` | Accommodation | Accommodation |
| `meal.md` | Meal | Food & Meal |
| `expense.md` | Expense | Cost Management |
| `user.md` | User | Shared/Identity |
| `application-settings.md` | Settings | Shared/Config |

---

## Process for New Entity

1. Read `docs/domain/event-storming-workshop.md` to find the domain events, commands, and policies for this entity.
2. Read `docs/domain/enums.md` to identify relevant enumerations.
3. Read `docs/domain/value-objects.md` to identify reusable value types.
4. Draft the entity file following the structure above.
5. Check all Hard Invariants — add as Business Rules where applicable.
6. Verify BR/VR numbering does not conflict with any existing file.
7. Present the draft to the user for confirmation before committing.
8. Commit with: `docs: add <entity-name> entity`

## Process for Updating an Entity

1. Read the existing entity file in full.
2. Identify the highest existing BR-X-NNN and VR-X-NNN numbers.
3. Apply changes, continuing the numbering sequence.
4. Verify the entity's Hard Invariants are still correctly represented.
5. Update `docs/domain/event-storming-workshop.md` if domain events are added or changed.
6. Commit with: `docs: update <entity-name> <brief change description>`

---

## Ubiquitous Language (always use these terms)

| Term | Definition |
|------|-----------|
| Organizer | User who creates and manages the event |
| Family Member | Invited user who RSVPs for themselves and their guests |
| Guest | Person added by a family member (Direct or Proxy) |
| Cousinade | The family reunion event |
| Confirmed attendance | ACCEPTED + LATE_RESPONSE |
| Buffer attendance | Confirmed + NO_RESPONSE |
| Catering Lock | Automatic freeze of meal quantities at RSVP deadline |
| Late RSVP Window | Organizer-configured window post-deadline for first-time NO_RESPONSE submissions |

---

## Validation Checklist (run before every commit)

- [ ] Entity file follows the 10-section structure in order
- [ ] All BR-X-NNN numbers are unique within the entity and continue the existing sequence
- [ ] All VR-X-NNN numbers are unique within the entity and continue the existing sequence
- [ ] Hard Invariants for this entity are represented as Business Rules
- [ ] Domain events match the naming conventions and are listed in `docs/domain/event-storming-workshop.md`
- [ ] `eventId` foreign key is present in the attributes table (all entities except `event.md` and `user.md`)
- [ ] Ubiquitous language terms are used consistently throughout

---

## Commit Format

```
docs: <verb> <entity-name> <brief description>
```

Examples:
- `docs: add meal entity with catering lock rules`
- `docs: update accommodation BR-A-005 overbooking prevention`
- `docs: add VR-G-003 guest proxy conversion validation`
