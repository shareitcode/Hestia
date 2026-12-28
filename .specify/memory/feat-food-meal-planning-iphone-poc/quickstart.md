# Quickstart: Hestia iPhone POC — Food & Meal Planning

This document describes how to run and validate the static prototype. No installation, package restore, or build step is required.

## Local preview

From the repository root:

```sh
python3 -m http.server 8000 --directory poc/food-meal-planning-iphone-poc
```

Open `http://localhost:8000` on a desktop browser or a phone that can reach the development machine. No install, package restore, or build step is required.

The interface supports English and French. Change languages using the language selector; the choice and demo data last only for the current in-memory session. Refresh resets the demo. Demo and user-entered names and dietary tags retain their original language; unit labels are translated while their underlying values remain unchanged.

Menu items and contributions use the shared unit list: kilograms, grams, litres, pieces and portions. A contribution in pieces requires whole portions per piece and displays its calculated total. Eligible linked contributions convert between g and kg, or from pieces to portions; incompatible quantities stay visible separately. Product-specific weight-to-portion standards remain undecided.

## Focused rule tests

Use Node.js with its built-in test runner:

```sh
node --test poc/food-meal-planning-iphone-poc/tests/*.test.mjs
```

The tests should use explicit clock instants (no waiting) for RSVP cutoff and lock behavior and cover:

- Event date order, deadline-before-start, and meal-within-event-range validation.
- Late cutoff (`event start date - lateRsvpWindowDays`) must occur after the RSVP deadline; attending responses require a known age.
- Meal types are limited to the existing `MealType` enum; invalid values are rejected.
- The RSVP deadline input is date-only; its stored timestamp is the end of that local date. An RSVP at that instant is on time; submitted RSVPs cannot be edited once time is later. Test late-response eligibility through the end of the local date `event start date - lateRsvpWindowDays`, and rejection immediately afterward.
- First-ever `NO_RESPONSE` may Accept or Decline after the RSVP deadline and through the end of the inclusive cutoff date (`event start date - lateRsvpWindowDays`); both answers become `LATE_RESPONSE` and count in Confirmed, while meal quantities include only meals marked `ATTENDING`. Late Guests cannot vote/select menu.
- Confirmed = `ACCEPTED` + `LATE_RESPONSE`; With Buffer additionally includes each `NO_RESPONSE` once as an adult and no extra guests.
- Age tiers: FREE 0%, CHILD 50%, ADULT 100%; meal-specific attendance and dual-scenario quantities.
- Vote revisions before lock, declined-vote exclusion, and popularity only when LIKE is strictly greater than 60% of votes cast.
- Automatic snapshot creation once after deadline; no manual action, no snapshot mutation after late RSVP or clock rollback, and all non-cancelled meals captured.
- Pending non-responding Guests transition to `NO_RESPONSE` before the lock snapshot; eligible first-time late responses remain available through the cutoff date.
- Contribution status/unit compatibility; current net amounts can change without altering snapshot quantities; zero net remains displayed.

With the local preview running, open `/tests/navigation.html` in a browser to run the dependency-free navigation, unsaved-edit, role-switch, and automatic-lock checks; the page reports `PASS` or a failure.

## Manual iPhone X-sized walkthrough

Use Safari's responsive viewport at **375 × 812 CSS px** (or an iPhone X) and verify:

1. Open a clean seed; confirm a clear scope boundary and fictional demo records. The seed deadline is the end of the current local date.
2. As Organizer, create/adjust the event and add meals/items; verify date errors, chronological schedule, empty-menu rejection, and publish behavior.
   Before lock, open a meal to edit or delete it or its menu items. Existing votes and linked contributions remain unchanged after item edits; deleting an item removes its votes but keeps linked contributions unmatched. Deleting a meal removes its menu, votes, contributions and attendance responses after confirmation. Changing the event start date preserves the currently displayed inclusive duration (e.g. Jan 1–3 moved to Feb 15–17). The end date can still be edited manually. On save, every meal shifts by the same calendar-day offset while preserving its time and linked data. The event and shifted meals save atomically. See BR-E-010; published-event date restrictions remain in effect.
3. Switch to a seeded Guest, submit or review an RSVP, choose meal attendance, and submit an allowed vote/contribution. Switch back to Organizer and verify shared in-session state and contributor-name visibility.
   Navigate using the menu: Organizer has Event setup, Meals & menus, Attendance & dietary, and Shopping lists; Guest has RSVP, Dietary, Menus & voting, and Contributions. Open one meal/menu at a time. Change a field and verify navigation, role/Guest switching, and browser Back warn before discarding it; cancel keeps the edit.
4. Check Confirmed and With Buffer side-by-side in attendance, quantity, dietary, lock, and shopping views; no horizontal overflow or scenario toggle.
5. To try the automatic lock immediately without changing the device clock, set the RSVP deadline date to yesterday and save. Verify pending Guests become NO_RESPONSE and the snapshot is created once and remains unchanged after a late response. A same-day deadline remains open through the end of the day. Separately test active/resume catch-up with an injected clock.
6. Verify locked shopping quantities remain fixed while eligible compatible contribution changes affect current net amounts; zero and incomparable rows remain visible.
7. Test Copy, Print, refresh-to-seed reset, and the Works / Not yet supported description.
8. Check that the viewport has no horizontal overflow in Organizer and Guest views; both scenarios are visible simultaneously in each planning and shopping summary.
9. Check every core control has a 44 × 44 CSS-pixel minimum target, all controls have programmatic labels, keyboard focus is visible, and validation/status messages are announced.
10. Check empty states for no meals, no menu items, no dietary restrictions, no contributions, and a fully covered shopping list.

The Node test suite is the automated business-rule validation. Browser checks should be recorded as completed only after testing in Safari or an available browser at the target viewport; a static source review is not a substitute for Safari validation.

## Implemented prototype files

- `index.html`, `styles.css`: semantic shell, scope disclosure, responsive layout, focus, touch targets, and print styling.
- `src/domain.mjs`: deterministic domain rules and calculations.
- `src/seed.mjs`: fictional relative-date seed.
- `src/app.mjs`: in-memory role switching, forms, lifecycle deadline checks, and rendering.
- `tests/domain.test.mjs`: focused Node built-in tests.

## Pages publication prerequisites

The workflow at `.github/workflows/food-meal-planning-pages.yml` deploys only on push to `feat/food-meal-planning/iphone-poc`, and uploads only the POC app directory. The deployed POC is at https://shareitcode.github.io/Hestia/. GitHub Pages must use **GitHub Actions** as its source, and the `github-pages` environment must permit this branch. Keep the POC on this branch without merging it to `master` or `main`.
