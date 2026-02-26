<!--
Sync Impact Report
Version change: 1.0.0 → 1.1.0
Added sections: Git Conventions (branch naming, commit format, merge strategy, releases)
Templates requiring updates: None — git conventions are new content.
Deferred TODOs: Technology stack (not yet decided — constraint will be added when stack is chosen).
-->

# Hestia Constitution

## Core Principles

### I. Domain-First Development (NON-NEGOTIABLE)
Every feature MUST originate from the domain model:
- No implementation begins without a corresponding entity definition in `docs/domain/entities/`
- Domain events, commands, and policies MUST be defined in `docs/domain/event-storming-workshop.md` before any code is written
- The ubiquitous language (Organizer, Family Member, Guest, Cousinade, RSVP, Catering Lock, etc.) MUST be used consistently across all artifacts — code, tests, APIs, and UI copy
- Business rules follow the `BR-X-NNN` naming convention; validation rules follow `VR-X-NNN`

### II. Spec-Before-Code (NON-NEGOTIABLE)
Specifications and user stories MUST be written and agreed upon before implementation:
- Each feature requires a spec file created via `/speckit.specify` before a plan is generated
- Specs MUST be technology-agnostic — focus on *what* and *why*, not *how*
- User stories MUST be independently testable slices (each story delivers standalone value)
- Hot spots and ambiguities MUST be resolved before moving to `/speckit.plan`

### III. Dual-Scenario Planning (NON-NEGOTIABLE)
Every planning-facing feature MUST display two scenarios simultaneously:
- **Confirmed**: attendees with status ACCEPTED or LATE_RESPONSE only
- **With Buffer**: Confirmed + NO_RESPONSE guests (each counted as 1 adult, non-drinker, no unknown guests)
- No toggle, no default — both columns always visible in accommodation, food, and cost views
- Buffer assumptions are fixed: NO_RESPONSE → 1 adult, non-drinker; no guests estimated

### IV. Collaborative Domain Decisions
Domain decisions MUST be made collaboratively — not unilaterally:
- Copilot acts as presenter/facilitator; the user (business expert) provides all domain answers
- Hot spots are resolved one at a time using `ask_user` — never in batch
- No hot spot is marked ✅ resolved without explicit user confirmation
- Resolutions are committed immediately (one commit per hot spot, no Co-authored-by trailers)

### V. Hard Invariants — Never Bypass
These rules are absolute; no role, mode, or edge case overrides them:
- **Accommodation capacity**: overbooking is never allowed; system enforces hard limit
- **RSVP deadline lock**: submitted RSVPs cannot be modified after the deadline — no override for any role
- **Catering lock**: quantities freeze automatically at the RSVP deadline; the snapshot is immutable
- **Alcohol costs**: always tracked separately; children are never charged for alcohol regardless of settings
- **LATE_RESPONSE**: applies only to a first-ever post-deadline submission by a NO_RESPONSE guest (limited scope: attendance + contributions only, no menu selection)

## Git Conventions

See full details in `docs/CONTRIBUTING.md`. Summary:

### Workflow
- **Trunk-based development** — `master` is always releasable
- Short-lived feature branches; rebased onto `master` (linear history, no merge commits)
- Direct push to `master` allowed for `docs:` / `chore:` only

### Branch Naming
Format: `type/[scope/][story-id/]short-description` — always lowercase, hyphens only

```
feat/rsvp/E3-02/deadline-lock
fix/accommodation/hard-capacity
docs/event-storming-hs-12
chore/docfx-path-fix
```

### Commit Messages
Format: `type[(scope)]: short description` — scope is optional

Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`

Rules:
- English, imperative mood
- Max 72 chars on subject line
- ❌ **No `Co-authored-by` trailers** — ever
- Reference IDs (`E3-02`, `HS-5`) in **footer only**, never in subject line
- **Max 20 files per commit** — aim for 10 or fewer; split large changes into focused commits

### Releases
Tags on `master` following semver: `v1.0.0`

## Documentation Standards

- Domain entities: `docs/domain/entities/<entity>.md` (one file per aggregate)
- Enumerations: `docs/domain/enums.md`
- Value objects: `docs/domain/value-objects.md`
- User stories: `docs/user-stories/` (organized by epic)
- Acceptance tests: `docs/acceptance-tests/`
- Specifications: `.specify/memory/` (spec kit artifacts)
- All documentation in English; ubiquitous language terms used verbatim

## Domain Workshop Process

When conducting event storming or domain refinement sessions:
1. Present one question at a time using `ask_user` — never bundle multiple questions
2. Scribe each confirmed decision immediately to the relevant entity file
3. Commit after each confirmed decision with a conventional commit message
4. Never add Co-authored-by trailers to commits

## Governance

- This constitution supersedes all other development guidelines for Hestia
- Amendments require: documentation of the change, rationale, and update to this file
- `CONSTITUTION_VERSION` follows semantic versioning:
  - MAJOR: principle removals or redefinitions that break prior approach
  - MINOR: new principle or material expansion
  - PATCH: clarifications, wording, non-semantic refinements
- All feature work MUST be validated against this constitution before implementation

**Version**: 1.1.0 | **Ratified**: 2026-02-25 | **Last Amended**: 2026-02-26
