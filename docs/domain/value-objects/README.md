# Value Objects

## Overview
Value objects are immutable objects that represent descriptive aspects of the domain with no conceptual identity. They are defined by their attributes rather than an identifier.

## List of Value Objects
- [DateRange](./date-range.md) - Period with start and end dates
- [Money](./money.md) - Amount with currency
- [Address](./address.md) - Physical location
- [ContactInfo](./contact-info.md) - Contact methods (email and/or phone)
- [DietaryRestriction](./dietary-restriction.md) - Dietary patterns/preferences
- [AllergenInfo](./allergen-info.md) - Specific food allergen and severity
- [MealTime](./meal-time.md) - Specific date and time for a meal
- [Quantity](./quantity.md) - Amount with units
- [NightStay](./night-stay.md) - Nights a guest is staying
- [PaymentReference](./payment-reference.md) - Reference to an external payment
- [AccessibilityNeeds](./accessibility-needs.md) - Special accessibility requirements

## Identity Value Objects

Identity value objects are a distinct sub-category: thin, immutable wrappers over a `UUID` that give each entity's identifier its own type (e.g. `EventId` vs. `UserId`). They exist purely to prevent **primitive obsession** — passing the wrong kind of ID where another is expected — even though both wrap the same underlying `UUID`. Unlike the descriptive value objects above (Money, Address, etc.), they have no business behavior and are named after the entity/sub-entity they identify.

**Wire format**: Identity VOs are a domain-layer typing concern only. JSON payloads and SQL columns are unaffected — IDs still serialize as plain UUID strings and persist as `UUID` columns (see the wire format note in each doc below and the SQL schema notes in the corresponding entity file).

**Aggregate root IDs**:
- [EventId](./event-id.md) - Identifies an Event
- [UserId](./user-id.md) - Identifies a User
- [HouseId](./house-id.md) - Identifies a House (referenced by Accommodation; no dedicated House entity doc yet)
- [AccommodationId](./accommodation-id.md) - Identifies an Accommodation
- [RsvpId](./rsvp-id.md) - Identifies an RSVP
- [InvitationId](./invitation-id.md) - Identifies an Invitation
- [MealId](./meal-id.md) - Identifies a Meal
- [ExpenseId](./expense-id.md) - Identifies an Expense
- [GuestId](./guest-id.md) - Identifies a Guest
- [ApplicationSettingsId](./application-settings-id.md) - Identifies the ApplicationSettings singleton

**Sub-entity IDs**:
- [BookingId](./booking-id.md) - Identifies a Booking (within Accommodation)
- [MealMenuItemId](./meal-menu-item-id.md) - Identifies a MealMenuItem (within Meal)
- [MealVoteId](./meal-vote-id.md) - Identifies a MealVote (within Meal)
- [MealContributionId](./meal-contribution-id.md) - Identifies a MealContribution (within Meal)
- [ExpenseSplitId](./expense-split-id.md) - Identifies an ExpenseSplit (within Expense)
- [RsvpModificationId](./rsvp-modification-id.md) - Identifies an RSVPModification (within RSVP)
- [InvitationReminderId](./invitation-reminder-id.md) - Identifies an InvitationReminder (within Invitation)

---

## Usage Guidelines

### When to Use Value Objects

✅ **Use value objects when**:
- The concept has no identity (two addresses with same values are identical)
- The concept is immutable
- You want to encapsulate validation logic
- You need rich behavior associated with the value

❌ **Don't use value objects when**:
- The concept needs an identifier
- The concept has a lifecycle

> **Note**: "The concept needs an identifier" refers to modeling the *entity itself* as a value object — it does not apply to identity value objects (see above). An identifier's own type (`EventId`, `UserId`, etc.) is still immutable, has no lifecycle, and is compared by value, so it correctly follows the value object pattern even though it identifies an entity.
- You need to track history/changes

### Implementation Tips

1. **Immutability**: Value objects should never change after creation
2. **Validation**: Always validate in constructor
3. **Equality**: Compare by value, not reference
4. **Methods**: Add behavior relevant to the value (formatting, calculations)
5. **Serialization**: Provide JSON serialization/deserialization

---

## Related Documentation
- [Enums](../enums.md) - Enumeration types used in value objects
- [Entities](../entities/) - Domain entities that use these value objects
- [Event Storming Workshop](../event-storming-workshop.md) - Business rules involving value objects
