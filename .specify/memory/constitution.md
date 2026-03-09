<!--
Sync Impact Report
Version change: 1.3.0 → 1.4.0
Changed: Technology stack decided and added as Section VI.
Stack: Blazor WASM PWA + ASP.NET Core Web API + PostgreSQL + OVH VPS.
Architecture: API-first — Hestia.Api and Hestia.Web are independent projects.
Deferred TODOs: None.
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

#### User Story Format
Stories live in `docs/user-stories/epic-<NN>-<name>.md`. Each story follows this structure:

```
### Story E<epic>-<NN>: <Title>
**Status**: 🔴 Not Started | 🟡 In Progress | ✅ Done
**Priority**: High | Medium | Low
**Story Points**: <fibonacci>

**As an** <role: Organizer | Family Member | Guest>
**I want to** <action>
**So that** <outcome / value>

#### Acceptance Criteria
1. **Given** <precondition> **When** <action> **Then** <expected result>
2. ...

#### Happy Path
Step-by-step numbered list of the main success flow.

#### Edge Cases
- **Scenario**: <description> → **Expected**: <behaviour>

#### Technical Notes
Implementation hints, dependencies, constraints.

#### Dependencies
- Depends on: E<epic>-<NN>
```

**INVEST criteria** — every story must be: Independent · Negotiable · Valuable · Estimable · Small · Testable.
Role vocabulary: *Organizer*, *Family Member*, *Guest* — never "user" or "attendee" in story subject.

### III. Dual-Scenario Planning (NON-NEGOTIABLE)
Every planning-facing feature MUST display two scenarios simultaneously:
- **Confirmed**: attendees with status ACCEPTED or LATE_RESPONSE only
- **With Buffer**: Confirmed + NO_RESPONSE guests (each counted as 1 adult, non-drinker, no unknown guests)
- No toggle, no default — both columns always visible in accommodation, food, and cost views

### IV. Collaborative Domain Decisions
Domain decisions MUST be made collaboratively — not unilaterally:
- Copilot acts as presenter/facilitator; the user (business expert) provides all domain answers
- Hot spots are resolved one at a time using `ask_user` — never in batch
- No hot spot is marked ✅ resolved without explicit user confirmation
- Resolutions are committed immediately (one commit per hot spot)

### V. Hard Invariants — Never Bypass
These rules are absolute; no role, mode, or edge case overrides them:
- **Accommodation capacity**: overbooking is never allowed; system enforces hard limit
- **RSVP deadline lock**: submitted RSVPs cannot be modified after the deadline — no override for any role
- **Catering lock**: quantities freeze automatically at the RSVP deadline; the snapshot is immutable
- **Alcohol costs**: always tracked separately; children are never charged for alcohol regardless of settings
- **LATE_RESPONSE**: applies only to a first-ever post-deadline submission by a NO_RESPONSE guest (limited scope: attendance + contributions only, no menu selection)

---

## VI. Technology Stack (DECIDED — 2026-03-02)

### Architecture
API-first, two independent projects. No shared hosting between client and API.

```
Hestia.Api    ← ASP.NET Core Web API  (independent — any client can consume it)
Hestia.Web    ← Blazor WebAssembly PWA (web client, consumes Hestia.Api over HTTP)
```

Future client (MAUI mobile app) consumes `Hestia.Api` directly — no changes to the API needed.

### Technology Decisions

| Layer         | Technology                           | Notes                                                          |
|---------------|--------------------------------------|----------------------------------------------------------------|
| Web client    | Blazor WebAssembly .NET 10 + PWA     | Native PWA template (`--pwa`); runs in browser                 |
| UI components | MudBlazor                            | Mobile-responsive, free, actively maintained                   |
| Backend API   | ASP.NET Core Web API (.NET 10)       | REST + SignalR hub for real-time                               |
| Auth          | ASP.NET Core Identity + JWT          | JWT for stateless API auth                                     |
| Real-time     | SignalR                              | Bed booking notifications, live RSVP dashboard updates         |
| Database      | PostgreSQL                           | EF Core; JSON columns for snapshots (catering lock)            |
| ORM           | Entity Framework Core                | Code-first migrations                                          |
| File storage  | Local filesystem on VPS              | Receipts, event images — served via API static files           |
| Email         | OVH E-mail + MailKit for send e-mail | Invitations, reminders, notifications                          |
| Hosting       | OVH VPS + Nginx + Podman             | Nginx serves WASM static files; proxies `/api/*` to Hestia.Api |
| Language      | C# 12                                | Both projects; F# not used                                     |

### Hard Architecture Rules
- `Hestia.Domain` contains Domain entities, value objects, and events only — no dependencies
- `Hestia.Application` contains Use Cases (Command pattern), Repository interfaces, and Application Services — depends on `Hestia.Domain` but not on infrastructure
- `Hestia.Web.Domain` contains **client-side business rules only**: immutable copies of relevant DTOs, client-specific validation rules, and behaviors that protect the UI layer from infrastructure/technology changes — intentionally simpler than `Hestia.Domain`
- `Hestia.Web.Adapter` is the **MVVM presentation layer**: ViewModels that bind `Hestia.Web.Application` use cases to Blazor pages and components
- `Hestia.Api` has **no reference** to `Hestia.Web` — the API does not know its clients
- `Hestia.Web` communicates with the API **only via HTTP** (no shared in-process calls)
- **No shared DTO library** — API and Web each define their own DTOs independently
- All API endpoints are versioned (`/api/v1/...`)
- SignalR hub endpoint: `/hubs/events` — Nginx must pass WebSocket upgrade headers

### Project Structure (target)
```
src/
├── Api/                                       ← ASP.NET Core Web API
│   ├── Domain/Hestia.Domain/                  ← Entities, value objects, domain events
│   ├── Application/Hestia.Application/        ← Use cases (Command pattern), Repositories, Application Services
│   └── Infrastructure/
│       ├── Hestia.WebApi/                     ← Controllers, SignalR hubs, middleware
│       ├── Hestia.Persistence/                ← EF Core, Repositories implementations
│       └── Hestia.Tools/                      ← email (Services), file storage (Repositories, Services)
└── Web/                                       ← Blazor WASM
    ├── Adapter/Hestia.Web.Adapter/            ← Pages/Components Models, Pages/Components ViewModels, Call Use Cases
    ├── Domain/Hestia.Web.Domain/              ← Entities, value objects, domain events
    ├── Application/Hestia.Web.Application/    ← Use cases (Command pattern), Repositories, Application Services
    └── Infrastructure/                        ← Shared UI components
        └── Hestia.Web.Blazor/                 ← Shared UI components
        │   ├── Hestia.Web.Components/         ← Shared UI components
        │   ├── Hestia.Web.Pages/              ← Blazor pages
        └── Hestia.Web.Persistence/            ← Repositories implementations (local storage, API client)
```

---

## Git Conventions

> **Source of truth**: `docs/CONTRIBUTING.md`

Summary: trunk-based development, rebase merge, no merge commits.
**Always ask for user approval before pushing** — show the diff or summarize changes and wait for explicit confirmation.
Branch format: `type/[scope/][story-id/]short-description`. Commit format: `type[(scope)]: description`.
IDs in footer only. No `Co-authored-by` trailers. Max 20 files per commit (aim for 10 or fewer).

---

## Documentation Standards

> **Source of truth**: `docs/` folder.

| Content         | Location                           |
|-----------------|------------------------------------|
| Domain entities | `docs/domain/entities/<entity>.md` |
| Enumerations    | `docs/domain/enums.md`             |
| Value objects   | `docs/domain/value-objects.md`     |
| User stories    | `docs/user-stories/` (by epic)     |
| Git conventions | `docs/CONTRIBUTING.md`             |
| Specifications  | `.specify/memory/<branch>/spec.md` |

All documentation in English. Ubiquitous language terms used verbatim across all artifacts.

---

## Domain Workshop Process

When conducting event storming or domain refinement sessions:
1. Present one question at a time using `ask_user` — never bundle multiple questions
2. Scribe each confirmed decision immediately to the relevant `docs/domain/entities/` file
3. Commit after each confirmed decision — one commit per hot spot

---

## Governance

- This constitution supersedes all other development guidelines for Hestia
- Amendments require: documentation of the change, rationale, and update to this file
- `CONSTITUTION_VERSION` follows semantic versioning:
  - MAJOR: principle removals or redefinitions that break prior approach
  - MINOR: new principle or material expansion
  - PATCH: clarifications, wording, non-semantic refinements
- All feature work MUST be validated against this constitution before implementation

**Version**: 1.4.0 | **Ratified**: 2026-02-25 | **Last Amended**: 2026-03-02
