# Research: Hestia iPhone POC — Food & Meal Planning

**Date**: 2026-12-22  
**Scope**: Resolve technology and GitHub Pages deployment choices for the approved, static POC. The feature specification has no blocking clarification questions.

## Static iPhone technology

**Decision**: Use semantic HTML, CSS, and dependency-free browser JavaScript ES modules. Do not use a framework, package manager, compiler, bundler, database, backend, service worker, or browser storage.

**Rationale**:
- This is a small, single-session client-side prototype; browser-native features are sufficient for forms, responsive UI, in-memory state, visibility/resume notifications, Clipboard API, and print.
- An app with no remote assets or external requests starts quickly on iPhone Safari and has no build or installation prerequisite.
- Native ES modules isolate pure business rules from rendering so Node's built-in test runner can test calculations and deadline behavior without dependencies.
- Reinitializing application state from seed data on each document load satisfies the explicit refresh-reset behavior more directly than adding persistence infrastructure.

**Alternatives considered**:
- Production Blazor WebAssembly / ASP.NET Core: rejected for this isolated prototype because it introduces a build and server/API architecture without required behavior.
- React/Vue or a CSS/UI framework: rejected because the UI is bounded and static, and dependencies/build tooling add weight and maintenance.
- Local/session storage, IndexedDB, or a service worker: rejected because data must be session-only and refresh must restore clean seeded state.
- Native iOS app: rejected because the stated outcome is a URL usable on iPhone without installation.

## Deadline execution in a static browser

**Decision**: Compare against the device clock while the page is active and invoke the same evaluator on initial load, `pageshow`, visibility return, and focus. Define the configured RSVP instant as on time (`submittedAt <= deadline`) and lock as due only after the instant (`now > deadline`). A catch-up check after inactivity creates the per-meal snapshot from current in-memory state, records the deadline as logical `lockedAt` and the actual check time separately, and never offers a manual lock/unlock.

**Rationale**: A static page has no process that can execute while closed. Browser lifecycle events plus a lightweight active-page timer meet the spec's automatic-on-open/resume behavior without implying server scheduling. A pure evaluator receiving `now` supports deterministic cutoff tests.

**Alternatives considered**:
- Background/server job or push notification: rejected because no backend is in scope.
- User-triggered lock: rejected because the spec explicitly disallows it.
- Lock at `now >= deadline`: rejected because the spec defines a response at the exact configured instant as on time and says the lock becomes due once device time is later.
- Recalculating snapshots after late responses or clock changes: rejected by snapshot immutability.

## GitHub Pages publishing

**Decision**: Recommend a branch-filtered GitHub Actions workflow on `feat/food-meal-planning/iphone-poc`, publishing only `poc/food-meal-planning-iphone-poc/`. Trigger only on `push` to that exact branch; use the official Pages configure/upload/deploy actions with least-privilege `contents: read`, `pages: write`, and `id-token: write` permissions and the `github-pages` environment. Do not add a default-branch merge fallback or `workflow_dispatch`.

**Rationale**: GitHub's official documentation confirms both direct branch publishing and custom workflow publishing are supported. Direct branch publishing may select any branch but publishes only that branch's repository root or `/docs`; it would not publish just the isolated POC subdirectory. An Actions artifact can contain exactly the POC directory, avoiding unrelated DocFX documentation and requiring no app build.

**Repository settings and permissions needed before the URL is live**:
1. A repository administrator must enable GitHub Pages and select **GitHub Actions** as the publishing source.
2. Actions must be allowed to run on the repository and the `GITHUB_TOKEN` must be allowed the job's Pages deployment permissions.
3. The `github-pages` environment/deployment protection must permit deployment from `feat/food-meal-planning/iphone-poc`; any environment branch restriction must be adjusted by an administrator.
4. The feature branch must be pushed by an authorized user. This plan does not push, enable Pages, or alter settings.
5. GitHub Pages is publicly accessible; use fictional demo records only and disclose that no real accounts or private data belong in the POC.

**Fallback/constraint**: Direct branch-source publishing from the feature branch is also technically supported if an administrator selects the branch, but its only source paths are repository root or `/docs`, so it is not the preferred isolated-app deployment. If Actions/Pages settings or permissions prevent the branch workflow, keep the POC on its feature branch and report the blocker; do not merge to `master` or `main`.

**Sources**:
- GitHub Docs, “Configuring a publishing source for your GitHub Pages site”: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- GitHub Docs, “Using custom workflows with GitHub Pages”: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- GitHub Docs, “Manually running a workflow”: https://docs.github.com/en/actions/managing-workflow-runs/manually-running-a-workflow — `workflow_dispatch` requires the workflow file to exist on the default branch.
- GitHub docs state that a publishing source can be any branch with either `/` or `/docs`, and that a custom Pages workflow requires `pages: write` and `id-token: write` permissions plus an environment. Accessed 2026-12-22.

## Test approach

**Decision**: Keep business rules as pure ES module functions; use Node's built-in `node:test` and `node:assert` with no package manifest or added dependencies. Use a simple local static server only for manual browser testing.

**Rationale**: Tests can provide exact clock instants and isolate boundary cases, while the actual mobile browser pass validates Safari behavior, responsive layout, lifecycle callbacks, clipboard/print affordances, and refresh reset.

**Alternatives considered**:
- Add a test framework or browser automation dependency: rejected unless implementation reveals a specific test that cannot be covered with built-in facilities and manual browser checks.
- Rely only on manual validation: rejected because cutoffs, dual-scenario arithmetic, and snapshot immutability are small pure rules with deterministic automated tests.

## Domain rule decisions

**Decision**: Prohibit voting/menu selection for `LATE_RESPONSE`, following the feature requirement and the existing domain rule. The user confirmed that the late-RSVP cutoff is the end of the local calendar date `event.startDate - lateRsvpWindowDays`, inclusive, and confirmed the MealType names `SNACK` and `LATE_NIGHT`. The Event/RSVP/Meal entity docs and Epic 2/Epic 5 stories were aligned.

**Rationale**: The feature specification initially contained a contradictory vote-eligibility sentence that included `LATE_RESPONSE`; it was corrected to preserve the hard late-response restriction. The user resolved the late-window formula and canonical meal type labels, so implementation has one consistent source across domain entities and stories.

**Alternatives considered**:
- Permit `LATE_RESPONSE` voting: rejected because it violates the explicit restricted late-response rule repeated elsewhere in the spec and domain.
