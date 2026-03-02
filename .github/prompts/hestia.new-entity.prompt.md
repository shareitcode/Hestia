---
description: Create a new domain entity file for Hestia following the project's DDD conventions.
---

Create a new entity file at `docs/domain/entities/<entity-name>.md` for the entity described below.

## Entity to create

$SELECTION

---

## Rules

### File structure (mandatory order)
1. `# <Entity> Entity` — heading
2. `## Overview` — 2–3 sentences: what the entity represents, its role in the domain, which aggregate it belongs to
3. `## Attributes` — table: Name | Type | Required | Default | Constraints | Description
4. `## States/Lifecycle` — ASCII state diagram + state definitions + transition rules (omit if entity has no lifecycle)
5. `## Business Rules` — `### BR-<prefix>-NNN: <Title>` — continue from the highest existing BR number in this file
6. `## Relationships` — bullet list of belongs-to / has-many / references
7. `## Calculated Fields` — derived values with formulas (omit if none)
8. `## Validation Rules` — `### VR-<prefix>-NNN: <Title>` — continue from the highest existing VR number in this file
9. `## Domain Events` — one subsection per event with JSON payload example
10. `## JSON Examples` — one complete valid JSON example per major state
11. `## Implementation Notes` — constraints, indexing hints, edge cases

### Naming conventions
- Entity prefix for BR/VR: first letter(s) of entity name — e.g., Event → `E`, RSVP → `R`, Accommodation → `A`, Meal → `M`, Expense → `EX`, Guest → `G`, Invitation → `I`, User → `U`
- BR numbering: three digits, zero-padded — `BR-E-001`, `BR-E-002`, …
- Domain events: past tense PascalCase — `EntityCreated`, `StatusChanged`
- Attributes: camelCase — `rsvpDeadline`, `organizerId`

### Before writing
1. Read `docs/domain/event-storming-workshop.md` — check if this entity already has domain events, commands, or aggregate definitions; use them, do not invent new ones
2. Read `docs/domain/enums.md` — use existing enums for status/type fields; do not define inline enums
3. Read `docs/domain/value-objects.md` — use existing value objects (Money, DateRange, Address, etc.) where applicable
4. Read `docs/domain/README.md` — confirm which bounded context this entity belongs to
5. If the entity already exists as a placeholder or partial file, update it rather than replacing it

### After writing
1. Register the new entity in `docs/domain/README.md` under Domain Structure and the correct bounded context
2. If the entity introduces new enum values, add them to `docs/domain/enums.md`
3. If the entity introduces new value types, add them to `docs/domain/value-objects.md`
4. Add the relevant domain events to `docs/domain/event-storming-workshop.md` under the correct bounded context section

### Ubiquitous language — always use these exact terms
Organizer · Family Member · Guest (Direct / Proxy) · Cousinade · Confirmed attendance · Buffer attendance · Catering Lock · Late RSVP Window · Sleeping Spot · Catering Item · Guest Contribution
