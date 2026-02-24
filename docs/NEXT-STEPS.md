# Hestia — Next Steps

> Last updated: 2026-02-24  
> **Read this first** when coming back to work on Hestia.

---

## 🟢 Where We Left Off

The project is in the **planning phase** — no source code yet. All domain work is complete and documented.

| Area | Status |
|------|--------|
| Event Storming | ✅ Complete — 12 hot spots all resolved (v1.2) |
| Domain Model | ✅ Complete — 9 entities, value objects, enums |
| User Stories | ✅ Complete — 42 stories / 139 pts across 6 epics |
| GitHub Spec Kit | ✅ Initialized (v0.1.6) — constitution written |
| DocFX doc site | ✅ Running — `docfx docfx.json --serve` |
| Tech Stack | ❌ Not decided — **this is the first blocker** |
| Architecture | ❌ Not started |
| Source Code | ❌ Not started |

---

## 🔴 First Thing to Decide

**Choose the technology stack.** Everything below is blocked until this is done.

Questions to answer:
- **Backend**: .NET / Node.js / Python / other?
- **Frontend**: React / Vue / Blazor / other?
- **Mobile**: MAUI / React Native / Flutter / other?
- **Database**: PostgreSQL / SQLite / other?
- **Auth**: JWT / OAuth / session?

Once decided → update `.specify/memory/constitution.md` with the technology constraints (section: "5. Hard Invariants").

---

## 📋 Next Tasks (in order)

### 1. 🔴 Refine `.github/` — Copilot CLI guidelines and custom agents
The `.github/` folder needs to be expanded into a proper Copilot workspace with fine-grained instructions and dedicated agents. Cover:
- **`copilot-instructions.md`** — add code conventions (naming, file structure, patterns) once tech stack is decided; add architecture conventions (layering, dependency rules, folder structure per layer)
- **Git conventions** — conventional commits, branch naming (`NNN-short-description`), PR rules, no Co-authored-by trailer
- **Custom agent: Event Storming** — a dedicated agent that knows the workshop format, hot spot resolution process, domain event naming conventions, and always asks the user (as business expert) before recording decisions
- **Custom agent: User Stories** — a dedicated agent that knows the Hestia story format, INVEST criteria, acceptance scenario structure, and cross-checks against the domain model and constitution before writing
- **Custom agent: Domain Model** — agent that enforces BR/VR naming, entity file structure, and validates business rules against the event storming workshop
- **Prompts** — add custom prompts for common tasks (new entity, new story, new feature spec, domain decision)

Files to create/update:
- `.github/copilot-instructions.md` (update with conventions once stack known)
- `.github/agents/hestia.event-storming.agent.md`
- `.github/agents/hestia.user-stories.agent.md`
- `.github/agents/hestia.domain-model.agent.md`
- `.github/prompts/hestia.new-entity.prompt.md`
- `.github/prompts/hestia.new-story.prompt.md`

### 2. Fix `docfx` CLI — make it runnable directly in terminal
Currently requires `DOTNET_ROOT=$(dirname $(which dotnet)) ~/.dotnet/tools/docfx ...` which is not ergonomic.  
Fix options to investigate:
- Add `~/.dotnet/tools` to `$PATH` permanently (`.bashrc` / `.zshrc`)
- Or create a shell alias / wrapper script at a location already in `$PATH`
- Verify with: `docfx --version` after fix

### 3. Solve user story / spec sync — single source of truth
Currently user stories live in `docs/user-stories/` and specs in `.specify/memory/`.  
Both need to stay in sync, which means manual double updates. Fix options to investigate:
- Make `docs/user-stories/` the **only** source and have `.specify/memory/` reference (symlink or include) those files
- Or consolidate: move user stories into `.specify/memory/` and have DocFX pick them up from there
- Or write a simple script that syncs/validates consistency between the two locations
- Goal: one edit → both places always consistent

### 4. Review all docs — decide if enough detail to start development
Read through all documentation with fresh eyes:
- Are entity definitions complete enough to write a database schema?
- Are user stories detailed enough for a developer to implement without asking questions?
- Is anything missing for the chosen tech stack (once decided)?
- Update or add detail where needed before writing any code

### 5. Decide tech stack
See "First Thing to Decide" section above. Unblocks everything else.

### 6. Update the Spec Kit constitution
File: `.specify/memory/constitution.md`  
Add the chosen tech stack constraints to the constitution so all future specs are grounded in the right technology.

### 7. Create the first feature branch + spec
```bash
git checkout -b 001-rsvp-system
```
Then in Copilot chat:
```
/speckit.specify Epic 3 — RSVP & Attendance system. 
See docs/user-stories/epic-03-rsvp-attendance.md for the 10 user stories.
Reference the domain model in docs/domain/ and the baseline spec in .specify/memory/baseline/spec.md
```
This generates `.specify/memory/001-rsvp-system/spec.md` — the first proper technical spec.

### 8. Database schema design
- Create `docs/architecture/database-schema.md`
- ER diagram covering all 9 entities
- Reference entity files in `docs/domain/entities/`

### 9. API design
- Create `docs/architecture/api-design.md`
- REST endpoints per bounded context
- Auth flows, WebSocket events for real-time notifications (bed booking notifications)

### 10. Start development
- Scaffold the project structure under `src/` based on chosen tech stack
- Start with the domain layer (entities, value objects, enums)

### 11. CI/CD + GitHub Actions
- Set up build pipeline
- Run `docfx build` as part of CI to keep docs site always deployable
- Consider deploying `_site/` to GitHub Pages

---

## 📁 Key Files to Know

| File | What it is |
|------|-----------|
| `docs/domain/event-storming-workshop.md` | All domain decisions — read before touching domain |
| `docs/domain/entities/` | 9 entity files with business rules (BR-X-NNN) |
| `docs/user-stories/` | 42 stories across 6 epics |
| `.specify/memory/constitution.md` | Spec Kit constitution — project principles |
| `.specify/memory/baseline/spec.md` | Baseline spec with 7 scenarios and all FR |
| `.github/copilot-instructions.md` | Context file for Copilot — read automatically |
| `docfx.json` | Doc site config — `docfx docfx.json --serve` to run locally |

---

## ⚠️ Critical Business Rules (do not break)

1. **Deadline lock** — RSVPs are immutable after deadline. No role can override.
2. **LATE_RESPONSE** — First-time only, for NO_RESPONSE guests, limited scope (no menu).
3. **Dual-scenario** — Always show Confirmed + With-Buffer simultaneously. No toggle.
4. **Hard capacity** — Accommodation capacity never exceeded by anyone.
5. **Catering auto-lock** — CateringStatus → LOCKED automatically at deadline. Snapshot is immutable.
6. **Alcohol isolation** — Only adult declared-drinkers share alcohol costs. Children never pay.
7. **No manual reminders** — Only the automated schedule. Organizer cannot send ad-hoc reminders.
8. **Host + organizer notified** — Every bed booking AND cancellation triggers in-app + email to both.

---

## 💬 How to Resume with Copilot

Start a new session and say:

> "continue working on Hestia, load previous session"

Copilot will read `.github/copilot-instructions.md` automatically for full context.  
Also share this file if needed: `docs/NEXT-STEPS.md`
