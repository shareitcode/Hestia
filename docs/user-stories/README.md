# Hestia User Stories

## Overview
This directory contains all user stories organized by epic, following Extreme Programming (XP) practices.

## Epic Structure

### Epic 1: User Management & Authentication
Managing user accounts, profiles, and guest relationships.
- [Epic 1 Details](./epic-01-user-management.md)

### Epic 2: Event Management
Creating and managing cousinade events with dates, locations, and details.
- [Epic 2 Details](./epic-02-event-management.md)

### Epic 3: RSVP & Attendance Tracking
Invitation system, RSVP tracking, deadline management, reminders, and attendance dashboards.
- [Epic 3 Details](./epic-03-rsvp-attendance.md)

### Epic 4: Accommodation Management
House setup, bed assignments, booking system, and occupancy tracking.
- [Epic 4 Details](./epic-04-accommodation.md)

### Epic 5: Food & Meal Planning
Meal scheduling, catering menus, guest voting, contributions, and automated quantity calculations.
- [Epic 5 Details](./epic-05-food-meal-planning.md)

### Epic 6: Cost Management & Expense Sharing
Budget tracking, expense recording, cost splitting, and payment management.
- [Epic 6 Details](./epic-06-cost-management.md)

---

## User Story Format

Each user story follows this structure:

```
### Story ID: [EPIC-NUMBER]
**As a** [role]
**I want to** [action]
**So that** [benefit]

**Priority**: High/Medium/Low
**Story Points**: [estimation]

#### Acceptance Criteria
- **Given** [context]
  **When** [action]
  **Then** [expected outcome]

#### Happy Path
1. [Step 1]
2. [Step 2]
...

#### Edge Cases
- **Scenario**: [description]
  - **Expected**: [behavior]

#### Dependencies
- [Story IDs this depends on]
```

---

## Story Status Legend
- 🔴 Not Started
- 🟡 In Progress
- 🟢 Complete
- ⚪ Blocked

---

## XP Principles Applied

### INVEST Criteria
All stories should be:
- **Independent**: Can be developed separately
- **Negotiable**: Details can be refined
- **Valuable**: Delivers user value
- **Estimable**: Can be estimated
- **Small**: Completable in 1-3 days
- **Testable**: Has clear acceptance criteria

### Test-First Approach
- Acceptance criteria defined before coding
- Edge cases documented upfront
- Tests written before implementation

---

## Epic Progress

| Epic | Stories | Story Points | Completed | In Progress | Not Started |
|------|---------|-------------|-----------|-------------|-------------|
| Epic 1: User Management | 6 | 21 | 0 | 0 | 6 |
| Epic 2: Event Management | 6 | 18 | 0 | 0 | 6 |
| Epic 3: RSVP & Attendance | 10 (+1 removed) | 36 | 0 | 0 | 10 |
| Epic 4: Accommodation | 6 | 23 | 0 | 0 | 6 |
| Epic 5: Food & Meal Planning | 7 | 20 | 0 | 0 | 7 |
| Epic 6: Cost Management | 7 | 21 | 0 | 0 | 7 |
| **Total** | **42** | **139** | 0 | 0 | 42 |

---

## Contributing to Stories

When adding new stories:
1. Follow the standard format
2. Ensure INVEST criteria are met
3. Define clear acceptance criteria
4. Document happy path and edge cases
5. Identify dependencies
6. Update this README with story count
