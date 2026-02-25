---
agent: hestia.user-stories
description: Create a new Hestia user story following the INVEST criteria, Hestia story format, and domain model cross-check.
---

Create a new user story for the Hestia project.

The story to create is: $ARGUMENTS

Follow the user stories agent instructions:
1. Identify which epic this story belongs to (E1–E6) and read the corresponding epic file in `docs/user-stories/`.
2. Determine the next available story number within the epic.
3. Identify the actor using exact ubiquitous language (organizer / family member / guest).
4. Run the domain cross-check: read the relevant entity file(s) in `docs/domain/entities/`, enums in `docs/domain/enums.md`, and verify against the event storming workshop.
5. Write the story using the standard format (As a / I want to / So that + Acceptance Criteria + Happy Path + Edge Cases).
6. Validate against INVEST criteria and refine if needed.
7. Check for any Hestia-specific rules that apply (dual-scenario, LATE_RESPONSE, overbooking, alcohol costs, guest-follows-host).
8. Present the story to the user for review before committing.
9. On confirmation, append the story to the epic file and commit.
