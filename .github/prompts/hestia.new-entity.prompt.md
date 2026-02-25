---
agent: hestia.domain-model
description: Create a new Hestia domain entity following the standard 10-section structure, BR/VR naming conventions, and Hard Invariants.
---

Create a new entity for the Hestia domain model.

The entity to create is: $ARGUMENTS

Follow the domain model agent instructions:
1. Read `docs/domain/event-storming-workshop.md` to identify relevant domain events, commands, and policies for this entity.
2. Read `docs/domain/enums.md` and `docs/domain/value-objects.md` to identify any applicable types.
3. Check all existing entity files in `docs/domain/entities/` to understand existing BR/VR numbering and relationships.
4. Draft the entity file with all 10 required sections.
5. Ensure Hard Invariants are encoded as Business Rules where applicable.
6. Present the draft to the user for review before writing to disk.
7. On confirmation, write to `docs/domain/entities/<entity-name>.md` and commit.
