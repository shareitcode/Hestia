# Hestia — Project Guidelines

## Git Commits

- **Do not add `Co-authored-by` trailers** (e.g., Copilot or any AI assistant) to commit messages — keep commit history clean and author-only.
- Use conventional commit prefixes: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`
- Write commit messages in English, imperative mood (e.g., "add user entity", not "added")
- Reference story or hot spot IDs when applicable (e.g., `docs: resolve HS-3 accommodation overbooking`)

## Documentation

- All domain decisions are documented in `docs/domain/event-storming-workshop.md`
- Hot spots are marked 🔴 (open) or ✅ (resolved)
- Entity definitions live in `docs/domain/entities/`
- User stories live in `docs/user-stories/` organized by epic

## Event Storming Workshop

- Hot spots are resolved collaboratively with the business expert
- No hot spot is marked resolved without explicit confirmation from the business expert
- Resolutions are committed immediately after confirmation, one hot spot per commit
