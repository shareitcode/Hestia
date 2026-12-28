# User Interface Contract: Hestia iPhone POC — Food & Meal Planning

This is a UI contract for the static, single-device prototype. There is no public HTTP API or backend contract.

## Global behavior

- The page is usable at 375 × 812 CSS px with no horizontal scrolling in core flows.
- Organizer/Guest switching changes only the view and active demo Guest; both roles act on the same in-memory data. Label the switch as a demo role, not account sign-in.
- Use a mobile-friendly menu to show one page at a time without reloading the document. Organizer pages: Event setup (initial page), Meals & menus, Attendance & dietary, and Shopping lists. Guest pages: RSVP, Dietary, Menus & voting, and Contributions. Meal and published-menu lists open one meal at a time with an accessible way back.
- Before leaving a page, switching roles or Guests, or navigating between meal details with unsaved edits, ask whether to discard them. Cancel preserves the page and edits; confirm discards them. Browser Back must follow the same rule without resetting the session.
- Automatic deadline evaluation never waits for confirmation. If the lock invalidates unsaved changes, do not apply them; explain what happened. Preserve unrelated edits when an automatic update re-renders the current page.
- Show a visible **Works / Not yet supported** boundary. Supported: event/RSVP demo foundation, meals, menu, voting, contributions, dietary visibility, deadline lock, quantities, and shopping list. Unsupported: accommodation, cost management, custom age tiers, real invitations/notifications, durable storage, cross-phone sync, server-side deadline processing, production authentication, actual orders, and caterer integrations.
- Every relevant planning, snapshot, and shopping-list view displays Confirmed and With Buffer together; no toggle substitutes for either value.
- Refresh restores the clean seeded state. Do not write mutable demo data into cookies, URL parameters, browser storage, or a service worker.
- Use programmatic labels, visible keyboard focus, touch-sized controls (at least 44 × 44 CSS px), meaningful empty/error states, and status text announced through an appropriate live region.

## Organizer capabilities

1. Create/edit the demo event foundation: name, start/end date, location, RSVP deadline date, and late RSVP window. Do not ask for a deadline time; responses are on time through the end of that date in the device's local time zone. Reject end-before-start and deadline-at/after-event-start values.
2. Add meals within the inclusive event date range; show chronological ordering, and warn (without blocking) for equal-time overlaps.
3. Add categorized menu items, portion/quantity assumptions, dietary tags, and allergen details. Do not publish an empty menu. After lock, disable catering edits and state why.
   Select units explicitly from kilograms, grams, litres, pieces and portions. Piece/portion inputs per adult are whole; age-weighted totals may be fractional.
4. Review event/meal Confirmed and With-Buffer attendance, age-weighted quantities, dietary restriction counts, vote totals/proportions, suggestions, popularity (>60% LIKE), and named contributions.
5. Adjust planned item quantities only before lock.
6. Review locked shopping lists with both scenario quantities, current eligible compatible contributions, net amounts, zero rows, and separately shown incomparable contributions. Provide Copy and Print actions. Never present an actual order submission.

## Guest capabilities

- Select a seeded demo Guest and submit a first RSVP, including meal attendance and age (required when attending). Manage dietary details separately on the Dietary page.
- `ACCEPTED` Guests may view a published menu and vote `LIKE`, `DISLIKE`, `NEUTRAL`, or `NONE_OF_THESE`, optionally suggesting an alternative. Their vote may be revised only before lock.
- `ACCEPTED` Guests may vote while the menu is published and unlocked, and may declare/edit/cancel food contributions.
- Contributions use the shared unit list. For pieces, require whole portions per piece and immediately show the calculated total; pieces and portions quantities are whole.
- `LATE_RESPONSE` Guests may declare/edit/cancel contributions but cannot vote or select menu items. `PENDING`, `DECLINED`, and `NO_RESPONSE` Guests cannot contribute directly; a `NO_RESPONSE` Guest must first submit an eligible first-ever late response.
- Show duplicate counts without other contributors' names. `DECLINED` Guests cannot vote or contribute; exclude their prior votes from current summaries.
- A first-ever `NO_RESPONSE` Guest may Accept or Decline after the RSVP deadline and through the end of the inclusive cutoff date (`event start date - lateRsvpWindowDays`); both answers are recorded as `LATE_RESPONSE` and count in Confirmed, with meal quantities limited to meals marked `ATTENDING`. Do not expose RSVP edits, menu selection, or voting for `LATE_RESPONSE`.
- Once the device clock is later than the deadline, existing submitted RSVPs are read-only to both Organizer and Guest. A submission at the exact configured instant is on time.
- Dietary information may be updated after lock as a separate live profile detail; flag it as post-lock and do not revise the snapshot.

## Automatic deadline behavior

- RSVP submitted at or before the deadline is on time. Once the device clock is later than the deadline, the lock evaluator creates one immutable snapshot for each non-cancelled meal.
- Run the evaluator while the document is active and on load, `pageshow`, focus, and return to visible state. If the page was inactive/closed, catch up on next open/resume from the current in-memory state.
- Display the deadline and a locked state; never expose “Lock now”, “Unlock”, or equivalent manual controls.
- Preserve the same snapshot if the device clock moves backward or post-lock attendance/votes/contributions/dietary information change. Post-lock dietary changes may update the live summary with a clear after-lock warning.
- Shopping list is unavailable before lock. After lock, current eligible contributions may change the derived net amounts; locked scenario quantities remain unchanged.

## Empty, error, and safety states

- Provide useful empty states for no meals, no menu items, no dietary restrictions, no contributions, and fully covered shopping lists.
- Explain invalid event/meal date inputs and empty-menu publish attempts.
- Warn before removing an unlocked meal/item with linked votes or contributions; never silently lose linked data.
- Identify dietary/menu matches as informational only; never claim an item is medically safe.
- Do not imply persistent sharing or synchronization. Clipboard or print output is a user-initiated local handoff only.
