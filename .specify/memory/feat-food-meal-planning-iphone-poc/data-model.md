# Data Model: Hestia iPhone POC — Food & Meal Planning

This is a client-side session model for demonstration only. It is not a persisted schema or production API contract. The app creates seeded records on every page load and holds all changes in memory.

## Session State

**Entity**: `DemoSession` (in-memory root)

| Field | Type | Rules |
|---|---|---|
| `event` | `Event` | One event for the walkthrough |
| `guests` | `DemoGuest[]` | Fictional sample people; one record per person |
| `meals` | `Meal[]` | Ordered by local scheduled date/time |
| `menuItems` | `MenuItem[]` | Belong to one meal |
| `votes` | `MenuVote[]` | Latest vote per Guest and menu item |
| `contributions` | `FoodContribution[]` | Belong to a Guest and meal; optionally linked to a menu item |
| `snapshots` | `CateringSnapshot[]` | At most one immutable snapshot per non-cancelled meal |
| `activeRole` | `Organizer \| Guest` | UI-only single-phone role switch; not authentication |
| `activeGuestId` | `string` | Demo Guest identity shown in Guest mode |
| `lastDietaryChangeAtByGuest` | `Map<string, instant>` | Supports the post-lock-change notice without changing snapshots |

### Session state transitions

```text
Fresh page load → seed demo state → user edits in memory → refresh → fresh seed demo state
                                                   └→ deadline observed → locked meal snapshots
```

No state is serialized to storage, a URL, or a service. A snapshot already created in the current session is not removed or recalculated if the device clock later moves backward.

## Domain entities

### `Event`

| Field | Type | Validation / meaning |
|---|---|---|
| `id` | string | Session-local stable identifier |
| `name` | string | Required, meaningful event name |
| `startDate`, `endDate` | local date | End must not precede start |
| `location` | string | Required for event setup |
| `rsvpDeadline` | timestamp | Organizer selects a date only; the POC stores the end of that date in the device's local time zone. Must be strictly before event start; the exact deadline instant is on time |
| `lateRsvpWindowDays` | integer | Defaults to 7; defines the cutoff date relative to event start |
| `lateRsvpClosesAt` | local date-time instant | End of the local calendar date `event.startDate - lateRsvpWindowDays`; late response is allowed through this instant |
| `ageTiers` | fixed config | FREE: ages 0–5 / 0%; CHILD: 6–11 / 50%; ADULT: 12+ / 100% |

The selected device-local time zone is used for entry and display. No server clock or time-zone conversion service exists.

### `DemoGuest` and RSVP

| Field | Type | Validation / meaning |
|---|---|---|
| `id`, `displayName` | string | Fictional demo identity |
| `ageYears` | integer or null | Required for attending `ACCEPTED`/`LATE_RESPONSE` Guests; nullable for non-attending, pending, or declined records. `NO_RESPONSE` is estimated as one adult by rule. |
| `status` | enum | `PENDING`, `ACCEPTED`, `DECLINED`, `NO_RESPONSE`, or `LATE_RESPONSE` in the demonstration |
| `submittedAt` | instant or null | First response time; used for deadline and late-response rules |
| `mealAttendance` | map of meal ID to `ATTENDING` / `NOT_ATTENDING` | Used for responded Guests' meal-specific counts |
| `dietaryRestrictions` | string[] | Live display data; not a medical-safety assertion |
| `lateResponseEligible` | boolean | True only for a first-ever `NO_RESPONSE` Guest in the configured window |

**RSVP rules and transitions**:

```text
PENDING -- deadline passed with no response --> NO_RESPONSE
NO_RESPONSE -- first-ever response after deadline and inside window --> LATE_RESPONSE
ACCEPTED / DECLINED submitted by deadline --> status and submitted response become immutable after deadline
```

- A response is on time when submitted at or before `rsvpDeadline`.
- After the deadline, already-submitted RSVP data cannot be changed by either role.
- A first-ever late response is allowed only for `NO_RESPONSE` and submitted within the configured late window. The Guest may Accept or Decline; either answer is recorded as `LATE_RESPONSE` and included in event-level Confirmed counts. Meal quantities include the Guest only for meals marked `ATTENDING`. Late Guests may contribute food but cannot change menu selection, vote, or RSVP details again.
- Every attending `ACCEPTED` or `LATE_RESPONSE` Guest must have an age for portion calculation; the POC rejects an attending response when age is unknown rather than inventing a default. `NO_RESPONSE` remains one adult by the buffer rule.
- Dietary details may be updated separately after lock; show the current details and an after-lock warning without changing the saved catering snapshot.
- `ACCEPTED` Guests may vote while the menu is published and unlocked, and may declare/edit/cancel contributions.
- `LATE_RESPONSE` Guests may declare/edit/cancel contributions but cannot vote or select menu items. `PENDING`, `DECLINED`, and `NO_RESPONSE` Guests cannot contribute directly; a `NO_RESPONSE` Guest must first submit an eligible first-ever late response. Exclude declined Guests' existing votes from current vote totals.
- For With Buffer, each `NO_RESPONSE` person is counted as one adult for each meal, with no additional guests and no assumed dietary needs.

**Late-window rule**: The user confirmed that the cutoff date is `event.startDate - lateRsvpWindowDays` calendar days, inclusive through the end of that date. Reject an event configuration if the resulting cutoff instant is not after the RSVP deadline.

### `Meal`

| Field | Type | Validation / meaning |
|---|---|---|
| `id`, `eventId` | string | Event relationship |
| `name` | string | Required |
| `type` | enum | Use current domain enum names: `BREAKFAST`, `BRUNCH`, `LUNCH`, `SNACK`, `DINNER`, `LATE_NIGHT` |
| `scheduledAt` | local date-time | Date must be within inclusive event start/end dates |
| `location`, `description` | string or null | Optional |
| `cancelled` | boolean | Cancelled meals are excluded from automatic snapshot creation |
| `menuPublished` | boolean | Publish requires at least one menu item |

Two meals may share a time; show an overlap warning but permit saving. An unlocked menu/item edit warns about linked votes/contributions. Catering edits are rejected after a snapshot exists.

### `MenuItem`

| Field | Type | Validation / meaning |
|---|---|---|
| `id`, `mealId` | string | Belongs to one meal |
| `name`, `category` | string | Required; categories may include starters, mains, sides, desserts, and drinks |
| `description` | string or null | Optional |
| `plannedQuantity` | `{confirmed, withBuffer, unit}` | Adult-equivalent quantity using kg, g, litres, pieces or portions; Organizer may adjust before lock; per-adult pieces/portions are whole |
| `dietaryTags`, `allergens` | string[] | Guest-visible details; tags do not establish medical safety |

Popularity is `LIKE votes / votes cast > 0.60`; do not divide by zero. Popularity is a label/decision aid only. No undocumented automatic quantity multiplier is applied.

### `MenuVote`

| Field | Type | Validation / meaning |
|---|---|---|
| `guestId`, `menuItemId` | string | One current vote per Guest and menu item |
| `choice` | enum | `LIKE`, `DISLIKE`, `NEUTRAL`, `NONE_OF_THESE` |
| `suggestion` | string or null | Optional, particularly for `NONE_OF_THESE` |
| `updatedAt` | instant | Latest choice replaces prior choice while voting is open |

Only `ACCEPTED` Guests may vote on a published, unlocked menu. Organizer sees aggregation/suggestions; late Guests receive no menu-voting action.

### `FoodContribution`

| Field | Type | Validation / meaning |
|---|---|---|
| `id`, `guestId`, `mealId` | string | Declaring Guest and meal |
| `menuItemId` | string or null | Optional link for compatibility-based netting |
| `itemName` | string | Required |
| `quantity`, `unit` | number, enum | Positive quantity and explicit unit: kg, g, litres, pieces or portions; pieces and portions are whole |
| `portionsPerPiece` | positive integer or null | Required for pieces; total portions = quantity × portionsPerPiece |
| `status` | enum | `TENTATIVE`, `CONFIRMED`, `CANCELLED` |

Guests can edit/cancel their own contributions when otherwise eligible. Guest view shows duplicate-item counts but not other contributor names; Organizer view can show names. Only compatible `TENTATIVE` or `CONFIRMED` contributions reduce a shopping-list amount; `CANCELLED` or incomparable contributions do not.

### `CateringSnapshot`

| Field | Type | Validation / meaning |
|---|---|---|
| `id`, `mealId` | string | One snapshot per non-cancelled meal and session |
| `lockedAt` | instant | Configured RSVP deadline; logical lock time |
| `observedAt` | instant | Device time at the check that created the snapshot |
| `items` | frozen array | Per-item Confirmed and With-Buffer quantity/unit |
| `dietaryCounts` | frozen summary | Confirmed and With-Buffer restriction counts as they stood at snapshot creation |

Create automatically once `now > rsvpDeadline`. The snapshot captures the in-memory state on the first active/open/resume check after that instant, is immutable for the rest of the session, and is never updated by RSVP, vote, contribution, dietary, quantity, or clock changes. The UI can show current dietary information separately and flag post-lock updates.

### `ShoppingList` (derived view, not stored)

For each meal with a snapshot, render the frozen Confirmed and With-Buffer quantities together with current eligible contribution totals and net amounts. Compute net only for compatible item/unit pairs; show unmatched declarations separately. Never hide a zero-net item or a meal with no items. The view is unavailable until lock and can be copied or printed.

## Relationships

```text
Event 1 ── * DemoGuest/RSVP
Event 1 ── * Meal
Meal 1 ── * MenuItem
DemoGuest 1 ── * MenuVote ── 1 MenuItem
DemoGuest 1 ── * FoodContribution ── 1 Meal
Meal 1 ── 0..1 CateringSnapshot
```

## Calculation definitions

- **Confirmed people**: `ACCEPTED` + `LATE_RESPONSE`; responded Guests count for a meal only when their meal attendance is `ATTENDING`.
- **With Buffer people**: Confirmed + all `NO_RESPONSE` records; each `NO_RESPONSE` contributes exactly one adult-equivalent per meal.
- **Portion weight**: FREE `0`, CHILD `0.5`, ADULT `1.0`, multiplied by the per-adult planned portion assumption for that menu item.
- **Dietary summary**: current restriction counts for eligible meal attendees in both scenarios; do not infer restriction or safety data for unknown/no-response Guests.
- **Popular**: `likeCount / totalVotesCast > 0.60`, where total includes all cast choices; no votes means not popular.
- **Shopping list net**: `max(0, lockedScenarioQuantity - compatibleCurrentContributionQuantity)`. Preserve separate rows for incompatible units/unmatched items and keep zero visible.
- Convert linked eligible g/kg contributions in either direction and pieces to portions using `portionsPerPiece`; never infer the reverse or weight-to-portion conversions.
