# Hestia - Project Notes

## Project Information
- **Name**: Hestia (Greek goddess of hearth, home, and family)
- **Purpose**: Family reunion (cousinade) management application
- **Target Scale**: 30+ family members per event
- **Event Duration**: Multi-day weekend events (2-3 days)
- **Platform**: Web + Mobile (iOS/Android)

## Key Design Decisions

### RSVP System
- **Decision**: Use "No Response" status instead of auto-declining non-responsive guests
- **Rationale**: More family-friendly, allows buffer planning without assuming people won't come
- **Implementation**: Dual scenario planning (confirmed vs. with buffer) throughout the app

### Accommodation
- **Decision**: Hybrid booking mode (organizer-assigned + guest self-selection)
- **Rationale**: Flexibility for different family dynamics and preferences
- **Features**: Night-by-night tracking to identify peak attendance for meal planning

### Food Planning
- **Decision**: Integrate guest contributions with catering orders
- **Rationale**: Avoid duplicate food (e.g., multiple people bringing pies)
- **Features**: Smart quantity calculator that subtracts contributions from catering needs

## Open Questions (See specification for full list)
1. Technology stack preferences?
2. Hosting solution?
3. Budget constraints?
4. Food portion standards (French/European)?
5. Catering service integration?

## Next Steps
- [ ] Choose technology stack
- [ ] Design database schema
- [ ] Create UI/UX wireframes
- [ ] Define API structure
- [ ] Set up development environment

## Contribution Guidelines

### Git Commits
- **Do not add `Co-authored-by` trailers** (e.g. Copilot or any AI assistant) to commit messages — keep commit history clean and author-only.

---

*Notes created: 2026-02-18*
