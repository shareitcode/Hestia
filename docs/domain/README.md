# Hestia Domain Model

## Overview
This directory contains the complete domain model for Hestia, defining all entities, value objects, business rules, and relationships using Domain-Driven Design principles.

## Ubiquitous Language - Glossary

### Core Entities

**Event**  
A cousinade (family reunion) gathering spanning multiple days, organized by one or more family members.

**User**  
A person who can participate in events - either as an organizer or as a family member/guest.

**Invitation**  
A request sent to a user to RSVP for a specific event, containing a unique link and deadline.

**RSVP**  
A response to an invitation indicating attendance status (Accepted, Declined, Pending, No Response, Late Response) with detailed attendance information.

**Accommodation**  
Housing arrangements including houses, rooms, and sleeping spots (beds) where guests can stay during the event.

**Meal**  
A scheduled dining occasion during the event (e.g., Friday Dinner, Saturday Breakfast) with catering menu and attendance tracking.

**Expense**  
A cost incurred for the event (catering, accommodation, activities) that needs to be tracked and split among attendees.

### Value Objects

**DateRange**  
A period with start and end dates (e.g., event duration).

**Money**  
An amount with currency (e.g., €450.00).

**MealTime**  
Specific time slot for a meal (date + time).

**ContactInfo**  
Email address and/or phone number for communication.

**Address**  
Physical location with street, city, postal code, country.

**DietaryRestriction**  
Special food requirements (vegetarian, vegan, allergies, etc.).

### Key Concepts

**Organizer**  
A user with permissions to create events, send invitations, manage accommodations, and view full dashboards.

**Family Member**  
A registered user who receives invitations and can RSVP for themselves and their guests.

**Guest**  
A person brought by a family member (partner, children, friends). Can be invited directly (receives system email and submits own RSVP) or added via proxy (host family member submits RSVP on their behalf). See [Guest entity](./entities/guest.md).

**RSVP Deadline**  
The date/time by which guests must respond. After this, "Pending" becomes "No Response".

**Confirmed Attendance**  
Guests with "Accepted" or "Late Response" status - definitely coming.

**Buffer Attendance**  
Guests with "No Response" status - might come (included in planning scenarios).

**Catering Lock**  
When the RSVP deadline passes, meal catering quantities are automatically frozen into a snapshot. This locked snapshot is the basis for the shopping list and cost calculations. Post-lock RSVP changes (LATE_RESPONSE) are tracked but do not modify the snapshot.

**Late RSVP Window**  
A configurable window of days before the event start date during which NO_RESPONSE guests can still submit a limited first-time RSVP (attendance + contributions only, no menu selection).

**Sleeping Spot**  
A specific bed, sofa bed, or air mattress where someone can sleep.

**Catering Item**  
A food or drink option from the menu that guests can vote on.

**Guest Contribution**  
Food or drinks that a guest brings from home to share at the event.

---

## Domain Structure

```
docs/domain/
├── README.md (this file)
├── entities/
│   ├── application-settings.md
│   ├── event.md
│   ├── expense.md
│   ├── guest.md
│   ├── invitation.md
│   ├── accommodation.md
│   ├── meal.md
│   ├── rsvp.md
│   └── user.md
├── value-objects/
│   ├── README.md
│   ├── date-range.md
│   ├── money.md
│   ├── address.md
│   ├── contact-info.md
│   ├── dietary-restriction.md
│   ├── allergen-info.md
│   ├── meal-time.md
│   ├── quantity.md
│   ├── night-stay.md
│   ├── payment-reference.md
│   └── accessibility-needs.md
├── enums.md
├── event-storming-workshop.md
└── business-rules.md
```

---

## Bounded Contexts

### 1. Event Management Context
**Purpose**: Create and manage cousinade events  
**Entities**: Event, User (as Organizer)  
**Operations**: Create, update, publish, cancel events

### 2. RSVP & Attendance Context
**Purpose**: Handle invitations, responses, and attendance tracking  
**Entities**: Invitation, RSVP, User (as Family Member)  
**Operations**: Send invitations, submit RSVP, track responses, send reminders

### 3. Accommodation Context
**Purpose**: Manage housing arrangements and bed assignments  
**Entities**: Accommodation (House, Room, Bed), RSVP (for attendance count)  
**Operations**: Setup houses, assign beds, track occupancy

> **Documentation gap**: `House` is referenced conceptually (and via `HouseId` — see [HouseId](./value-objects/house-id.md)) but does not yet have a dedicated entity file under `docs/domain/entities/`. Tracked as a follow-up, out of scope for the current UUID → Value Object migration.

### 4. Food & Meal Context
**Purpose**: Plan meals, manage catering, track contributions  
**Entities**: Meal, CateringItem, GuestContribution, RSVP (for meal attendance)  
**Operations**: Create menus, vote on items, calculate quantities, generate shopping lists

### 5. Cost Management Context
**Purpose**: Track expenses and split costs  
**Entities**: Expense, Payment, RSVP (for cost splitting)  
**Operations**: Record expenses, calculate splits, track payments

---

## Entity Relationships Overview

```
User (Organizer)
  └── creates → Event
                  ├── has many → Invitations
                  │                └── results in → RSVP
                  ├── has many → Accommodations (Houses/Beds)
                  ├── has many → Meals
                  │                ├── has many → CateringItems
                  │                └── has many → GuestContributions
                  └── has many → Expenses
                                   └── has many → Payments

User (Family Member)
  ├── receives → Invitation
  ├── submits → RSVP
  ├── books → Sleeping Spot (Accommodation)
  ├── votes on → CateringItem
  ├── declares → GuestContribution
  └── makes → Payment
```

---

## Design Principles

### 1. Aggregate Roots
**Event** is the main aggregate root containing:
- Invitations
- Accommodations
- Meals
- Expenses

**RSVP** is an aggregate tracking:
- Response status
- Attendance details
- Meal preferences

### 2. Consistency Boundaries
- Changes to an Event don't require locking RSVPs
- RSVP status changes are independent
- Accommodation bookings are transactional per bed

### 3. Domain Events (will be defined in Event Storming)
Examples of events that occur in the system:
- EventCreated
- InvitationSent
- RSVPSubmitted
- RSVPStatusChanged
- DeadlinePassed
- BedBooked
- MealVoteRecorded
- ExpenseAdded

---

## Usage in User Stories

When writing user stories, reference entities clearly:

**Good Example**:
```
As an organizer
I want to create an Event with title, dates, and RSVP deadline
So that I can send Invitations to family members
```

**Bad Example**:
```
As an organizer
I want to create an event
So that people can come
```

---

## Next Steps

1. ✅ Review entity definitions in `/entities/` folder
2. ✅ Check value objects and enums
3. ✅ Review business rules
4. ✅ Validate relationships diagram
5. 🔄 Conduct Event Storming workshop to discover domain events
6. 🔄 Refine model based on Event Storming insights
7. 🔄 Update user stories with entity references

---

## Evolution

This domain model will evolve as we:
- Learn more through Event Storming
- Discover new requirements during development
- Get feedback from actual usage
- Identify missing concepts or relationships

**Version**: 1.1  
**Last Updated**: 2026-02-24  
**Status**: Domain model updated — all event storming hot spots resolved
