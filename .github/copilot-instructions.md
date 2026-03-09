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
├── CONTRIBUTING.md                          # Git conventions (source of truth)
└── PROJECT_NOTES.md                         # Key design decisions
```

`src/`, `tests/`, `config/` are empty placeholders; `assets/` contains only folder scaffolding.

---

## Domain Architecture

> Full domain model: `docs/domain/README.md` — bounded contexts, entity relationships, design principles.
> Entities: `docs/domain/entities/` — one file per aggregate with BR/VR rules and domain events.
> Enumerations: `docs/domain/enums.md` | Value objects: `docs/domain/value-objects.md`

Hestia uses **Domain-Driven Design**. Root aggregate: `Event`. Five bounded contexts:
1. Event Organisation | 2. RSVP & Attendance | 3. Accommodation | 4. Food & Meal | 5. Cost Management

**Ubiquitous language** — always use these exact terms:
- **Organizer** / **Family Member** / **Guest** (Direct or Proxy) / **Cousinade**
- **Confirmed attendance** = ACCEPTED + LATE_RESPONSE
- **Buffer attendance** = Confirmed + NO_RESPONSE
- **Catering Lock** / **Late RSVP Window**

---

## Hard Business Rules — Never Get These Wrong

> Full rules in `docs/domain/entities/` (BR-X-NNN) and `docs/domain/event-storming-workshop.md`.

- **Dual scenario planning** — all planning views always show *both* Confirmed and With-Buffer simultaneously. No toggle, no default.
- **LATE_RESPONSE ≠ late edit** — first-ever RSVP by a NO_RESPONSE guest post-deadline, limited to attendance + contributions only (no menu).
- **Hard accommodation capacity** — overbooking never allowed; no override for any role.
- **Host + organizer notification** — every bed booking or cancellation notifies both `host_user_id` and `organizer_id` via in-app + email.
- **Catering lock is automatic** — `lockedQuantitiesSnapshot` is immutable after RSVP deadline; LATE_RESPONSE does not update it.
- **Guest status follows host** — DECLINE cascades to all guests; re-accept resets guests to PENDING (prior status not restored).
- **Alcohol costs isolated** — only adult declared-drinkers pay; children never charged regardless of config.
- **No manual reminders** — automated schedule only; organizer cannot send ad-hoc reminders.

---

## Event Storming Workshop Process

- **Copilot = presenter/facilitator**, user = business expert
- **Never resolve a hot spot without explicit user confirmation** — use `ask_user`, one question at a time
- Scribe domain decisions immediately after confirmation (one commit per hot spot)
- Hot spots tracked in `docs/domain/event-storming-workshop.md` — 🔴 open / ✅ resolved
- After resolving, update the affected entity file(s) in `docs/domain/entities/`

---

## Git Conventions

> Full conventions: `docs/CONTRIBUTING.md` (source of truth).

- **Trunk-based development** — `master` always releasable; short-lived branches, rebase merge (no merge commits)
- **Always ask for user approval before pushing** — show the diff or summarize changes and wait for explicit confirmation
- **Branch**: `type/[scope/][story-id/]short-description` — lowercase, hyphens
- **Commit**: `type[(scope)]: description` — IDs in **footer only** (`Refs: E3-02`), never in subject
- **No `Co-authored-by` trailers** — ever
- **Max 20 files per commit** — aim for 10 or fewer
- **Releases**: semver tags on `master` — `v1.0.0`

---

## Technology Stack

**Architecture**: API-first, Clean Architecture on both sides — the API has no knowledge of its clients.

```
Api side:
  Hestia.Domain      ← Entities, value objects, domain events (no dependencies)
  Hestia.Application ← Use cases (Command pattern), Repository interfaces, Application Services
  Hestia.WebApi      ← ASP.NET Core Web API (.NET 10) — Features/ (Controllers), SignalR hubs, middleware
  Hestia.Persistence ← EF Core, Repository implementations
  Hestia.Tools       ← Email (MailKit), file storage

Web side:
  Hestia.Web.Domain      ← Client-side business rules, immutable DTO copies, client-specific behaviors
  Hestia.Web.Application ← Client use cases, Repository interfaces, Application Services
  Hestia.Web.Adapter     ← MVVM presentation layer: ViewModels binding use cases to Blazor pages/components
  Hestia.Web.Components  ← Shared UI components
  Hestia.Web.Pages       ← Blazor pages — Features/ (pages grouped by domain)
  Hestia.Web.Persistence ← Repository implementations (local storage, API HTTP client)
```

| Layer | Technology |
|-------|-----------|
| Web client | Blazor WebAssembly .NET 10 + PWA (native `--pwa` template) |
| UI | MudBlazor |
| API | ASP.NET Core Web API .NET 10 + SignalR (RESTful) |
| Auth | ASP.NET Core Identity + JWT |
| Database | PostgreSQL + EF Core (code-first) |
| File storage | Local filesystem on VPS, served via API |
| Email | OVH E-mail + MailKit |
| Hosting | OVH VPS + Nginx + Podman |
| Language | C# 13 |

**Hard rules:**
- `Hestia.Web.Domain` contains **client-side business rules only** — intentionally simpler than `Hestia.Domain`
- `Hestia.Web.Adapter` is the MVVM presentation layer (ViewModels) — not a hexagonal adapter
- **No shared DTO library** — API and Web define their own DTOs independently
- `Hestia.Api` has **no reference** to `Hestia.Web` — the API does not know its clients
- All API endpoints MUST be RESTful (`/api/v1/...`)
- `Hestia.Web` talks to the API via HTTP only — no in-process calls
- SignalR hub at `/hubs/events` — Nginx must pass WebSocket upgrade headers

---

## Entity File Structure

> Template: each `docs/domain/entities/<entity>.md` follows this order:
> Overview → Attributes table → States/Lifecycle → Business Rules (BR-X-NNN) → Relationships → Calculated Fields → Validation Rules (VR-X-NNN) → Domain Events (JSON payloads) → JSON Examples → Implementation Notes

When adding business rules, continue the existing BR numbering sequence for that entity.
