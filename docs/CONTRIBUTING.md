# Hestia — Project Guidelines

## Workflow — Trunk-Based Development

Hestia follows **trunk-based development**:

- `master` is the trunk — always releasable
- All work happens on **short-lived feature branches** (hours to a few days max)
- Branches are rebased onto `master` — **no merge commits**, linear history
- Direct pushes to `master` are allowed for trivial changes (`docs:`, `chore:`)
- Feature/fix work goes through a branch → rebase → fast-forward merge

---

## Branch Naming

Format: `type/[scope/][story-id/]short-description`

- Always **lowercase**, words separated by **hyphens**
- `type` matches the commit type (see below)
- `scope` is the bounded context when relevant
- `story-id` is the user story ID when the branch implements a specific story

**Examples:**
```
feat/rsvp/E3-02/deadline-lock
feat/accommodation/E4-03/bed-booking
fix/rsvp/late-response-scope
docs/event-storming-hs-12
chore/docfx-path-fix
```

---

## Commit Messages

Format: `type[(scope)]: short description`

- **Scope is optional** — use it when the context adds meaningful clarity
- English, **imperative mood** — `"add deadline lock"` ✅ / `"added deadline lock"` ❌
- Max 72 characters on the subject line
- **Story/hot-spot IDs go in the footer only** — never in the subject line

**Types:**

| Type | When to use |
|------|-------------|
| `feat` | New feature or behaviour |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `refactor` | Code restructuring, no behaviour change |
| `test` | Adding or updating tests |
| `chore` | Tooling, config, CI, dependencies |

**Subject line examples:**
```
feat(rsvp): add deadline lock
feat(accommodation): notify host and organizer on bed booking
fix(rsvp): correct LATE_RESPONSE scope
docs(domain): add BR-A-009 host notification rule
chore: fix docfx PATH configuration
```

**Full commit with body and footer:**
```
feat(rsvp): add deadline lock

Implements RSVP immutability after the event RSVP deadline.
No role can override once locked.

Refs: E3-02, HS-5
```

**Strict rules:**
- ❌ **Never push without explicit user approval** — always show the diff or summarize changes and wait for confirmation before running `git push`
- ❌ **No `Co-authored-by` trailers** — ever. No AI attribution. Author-only history.
- ❌ No `WIP` commits on `master`
- ✅ One commit per hot spot resolution
- ✅ **Max 20 files per commit** — aim for 10 or fewer; split large changes into multiple focused commits

---

## Releases & Tagging

- Releases are tagged on `master` following **semantic versioning**: `vMAJOR.MINOR.PATCH`
- `MAJOR` — breaking change or major milestone
- `MINOR` — new feature, backward compatible
- `PATCH` — bug fix or minor improvement

```bash
git tag -a v1.0.0 -m "feat: first production release"
git push origin v1.0.0
```

---

## Documentation

- All domain decisions are documented in `docs/domain/event-storming-workshop.md`
- Hot spots are marked 🔴 (open) or ✅ (resolved)
- Entity definitions live in `docs/domain/entities/`
- User stories live in `docs/user-stories/` organized by epic

## Event Storming Workshop

- Hot spots are resolved collaboratively with the business expert
- No hot spot is marked resolved without explicit confirmation from the business expert
- Resolutions are committed immediately after confirmation, one hot spot per commit

