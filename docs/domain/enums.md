# Enumerations

## Overview
This document defines all enumeration types used throughout the Hestia domain model.

---

## User & Authentication

### UserRole
**Purpose**: Define user permissions level

| Value | Description |
|-------|-------------|
| ADMIN | System administrator (full access) |
| ORGANIZER | Can create and manage events |
| FAMILY_MEMBER | Regular user (can RSVP, view events) |
| GUEST | Limited access (invited guests without account) |

### AuthProvider
**Purpose**: Authentication method used

| Value | Description |
|-------|-------------|
| EMAIL_PASSWORD | Traditional email/password |
| GOOGLE | Google OAuth |
| FACEBOOK | Facebook OAuth |
| APPLE | Apple Sign In |

---

## Event Management

### EventStatus
**Purpose**: Lifecycle state of an event

| Value | Description | Transitions To |
|-------|-------------|----------------|
| DRAFT | Event created but not published | PUBLISHED, CANCELLED |
| PUBLISHED | Event is active, invitations can be sent | ONGOING, CANCELLED |
| ONGOING | Event is currently happening | COMPLETED |
| COMPLETED | Event has ended | (terminal state) |
| CANCELLED | Event was cancelled | (terminal state) |

---

## RSVP & Attendance

### RSVPStatus
**Purpose**: Guest response status

| Value | Description | When Set |
|-------|-------------|----------|
| PENDING | Invited but hasn't responded | Initial state after invitation |
| ACCEPTED | Confirmed attendance | Guest submits RSVP with "attending" |
| DECLINED | Confirmed not attending | Guest submits RSVP with "not attending" |
| NO_RESPONSE | Deadline passed without response | Automatic after deadline |
| LATE_RESPONSE | First-time RSVP submitted after deadline (limited scope) | NO_RESPONSE guest submits attendance + contributions within the late RSVP window |

**Business Logic**:
- PENDING → (deadline passes) → NO_RESPONSE
- NO_RESPONSE → (guest responds within late RSVP window) → LATE_RESPONSE
- ACCEPTED and DECLINED are locked after the RSVP deadline — no further status changes allowed
- LATE_RESPONSE is limited in scope: attendance (coming/not coming) and food contributions only; catering menu selection is not available

### AttendeeType
**Purpose**: Type of attendee for age-based planning and cost calculation

| Value | Description | Default Age Range | Cost Rate |
|-------|-------------|-------------------|-----------|
| ADULT | Adult attendee — full food and alcohol costs | 12+ years (> childTierMaxAge) | 100% |
| CHILD | Child attendee — reduced food cost, no alcohol | 6–11 years (freeTierMaxAge < age ≤ childTierMaxAge) | 50% (configurable) |
| FREE | Free tier — no food or alcohol cost | Under 6 years (≤ freeTierMaxAge) | 0% |

**Notes**:
- All age thresholds are organizer-configurable per event via `event.ageTierConfig`
- Default thresholds: FREE = under 6, CHILD = 6–11, ADULT = 12+
- Children are **never** charged for alcohol regardless of tier settings
- Attendee age is captured at RSVP time and used consistently for meal quantities and cost splitting
- The INFANT value is deprecated — use FREE tier instead

### CateringStatus
**Purpose**: Lock state of catering quantities for a meal

| Value | Description | When Set |
|-------|-------------|----------|
| UNLOCKED | Quantities are live and updating | Default during planning and voting |
| LOCKED | Quantities frozen as snapshot at RSVP deadline | Automatically set when RSVP deadline passes |

**Business Logic**:
- UNLOCKED → LOCKED: Automatic when event.rsvpDeadline passes (CateringAutoLocked event emitted)
- Once LOCKED, the lockedQuantitiesSnapshot on the Meal entity is immutable
- Post-lock LATE_RESPONSE changes are recorded but do not update the snapshot

### MealAttendance
**Purpose**: Whether attending specific meal

| Value | Description |
|-------|-------------|
| ATTENDING | Will be present for this meal |
| NOT_ATTENDING | Won't be present for this meal |
| UNCERTAIN | Not sure yet |

---

## Invitation System

### InvitationStatus
**Purpose**: State of invitation delivery

| Value | Description |
|-------|-------------|
| PENDING | Created but not sent yet |
| SENT | Successfully sent |
| DELIVERED | Confirmed delivered (email/SMS) |
| OPENED | Recipient opened invitation |
| FAILED | Delivery failed |
| EXPIRED | Invitation expired |
| REVOKED | Cancelled by organizer |

### DeliveryMethod
**Purpose**: How invitation was sent

| Value | Description |
|-------|-------------|
| EMAIL | Sent via email |
| SMS | Sent via SMS/text message |
| BOTH | Sent via both email and SMS |
| LINK | Manual link sharing |

### ReminderType
**Purpose**: Type of reminder sent

| Value | Description |
|-------|-------------|
| AUTOMATIC | Scheduled automatic reminder |
| MANUAL | Manually sent by organizer |
| DEADLINE_WARNING | Special reminder near deadline |
| LATE_NOTICE | Notification after deadline |

---

## Accommodation

### HousingType
**Purpose**: Type of accommodation

| Value | Description |
|-------|-------------|
| HOUSE | Family house/home |
| APARTMENT | Apartment/flat |
| HOTEL | Hotel/motel |
| CAMPING | Campground/RV |
| OTHER | Other type |

### RoomType
**Purpose**: Type of room in accommodation

| Value | Description |
|-------|-------------|
| BEDROOM | Standard bedroom |
| LIVING_ROOM | Living room (with sofa beds) |
| BASEMENT | Basement room |
| LOFT | Attic/loft space |
| OUTDOOR | Outdoor space (tents) |
| OTHER | Other type |

### BedType
**Purpose**: Type of sleeping spot

| Value | Description | Typical Capacity |
|-------|-------------|------------------|
| SINGLE_BED | Standard single bed | 1 person |
| DOUBLE_BED | Double/full bed | 2 people |
| QUEEN_BED | Queen bed | 2 people |
| KING_BED | King bed | 2 people |
| BUNK_BED | Bunk bed | 2 people (stacked) |
| SOFA_BED | Convertible sofa | 1-2 people |
| AIR_MATTRESS | Inflatable mattress | 1-2 people |
| SLEEPING_BAG | Floor sleeping | 1 person |
| CRIB | Baby crib | 1 infant |
| OTHER | Other type | Variable |

### BookingMode
**Purpose**: How beds are assigned

| Value | Description |
|-------|-------------|
| ORGANIZER_ASSIGNED | Organizer assigns guests to beds |
| SELF_SELECTION | Guests choose their own beds |
| HYBRID | Mix of assigned and self-selection |
| FIRST_COME_FIRST_SERVED | Automatic assignment by RSVP order |

### BookingStatus
**Purpose**: State of bed booking

| Value | Description |
|-------|-------------|
| AVAILABLE | Bed is available |
| RESERVED | Bed is reserved (soft hold) |
| BOOKED | Bed is booked (confirmed) |
| BLOCKED | Bed is blocked (unavailable) |

---

## Food & Meal Planning

### MealType
**Purpose**: Type of meal

| Value | Typical Time | Description |
|-------|--------------|-------------|
| BREAKFAST | 7:00-10:00 | Morning meal |
| BRUNCH | 10:00-13:00 | Late morning combined meal |
| LUNCH | 12:00-14:00 | Midday meal |
| SNACK | Variable | Light snack/appetizers |
| DINNER | 18:00-21:00 | Evening meal |
| LATE_NIGHT | 21:00+ | After-dinner snacks |

### FoodCategory
**Purpose**: Categorize catering items and contributions

| Value | Description |
|-------|-------------|
| APPETIZER | Starters/hors d'oeuvres |
| MAIN_COURSE | Main dishes |
| SIDE_DISH | Side dishes |
| SALAD | Salads |
| DESSERT | Desserts/sweets |
| BREAD | Bread and baked goods |
| BEVERAGE_ALCOHOLIC | Alcoholic drinks |
| BEVERAGE_NON_ALCOHOLIC | Non-alcoholic drinks |
| CONDIMENT | Sauces and condiments |
| OTHER | Other category |

### DietaryType
**Purpose**: Dietary restrictions and preferences

| Value | Description |
|-------|-------------|
| VEGETARIAN | No meat, but may include dairy/eggs |
| VEGAN | No animal products |
| GLUTEN_FREE | No gluten (celiac disease) |
| LACTOSE_INTOLERANT | No dairy/lactose |
| NUT_ALLERGY | Allergic to nuts |
| SHELLFISH_ALLERGY | Allergic to shellfish |
| EGG_ALLERGY | Allergic to eggs |
| SOY_ALLERGY | Allergic to soy |
| HALAL | Follows halal dietary laws |
| KOSHER | Follows kosher dietary laws |
| DIABETIC | Diabetic diet (low sugar) |
| LOW_SODIUM | Low salt diet |
| PESCATARIAN | Vegetarian + fish |
| OTHER | Other dietary need |

### AllergenType
**Purpose**: Common food allergens

| Value | Description |
|-------|-------------|
| PEANUTS | Peanuts |
| TREE_NUTS | Almonds, walnuts, cashews, etc. |
| MILK | Dairy products |
| EGGS | Eggs |
| FISH | Fish |
| SHELLFISH | Shrimp, crab, lobster, etc. |
| SOY | Soy products |
| WHEAT | Wheat/gluten |
| SESAME | Sesame seeds |
| MUSTARD | Mustard |
| CELERY | Celery |
| LUPIN | Lupin beans |
| SULFITES | Sulfur dioxide/sulfites |

### VoteType
**Purpose**: Guest vote on catering items

| Value | Description |
|-------|-------------|
| LIKE | Likes this item |
| DISLIKE | Doesn't like this item |
| NEUTRAL | No preference |
| NONE_OF_THESE | Doesn't like any options in category |

### ContributionStatus
**Purpose**: Status of guest food contribution

| Value | Description |
|-------|-------------|
| PROPOSED | Guest proposes to bring item |
| CONFIRMED | Contribution confirmed |
| CANCELLED | Guest cancelled contribution |
| BROUGHT | Item was brought (confirmed at event) |

---

## Cost Management

### ExpenseCategory
**Purpose**: Type of expense

| Value | Description |
|-------|-------------|
| CATERING | Food and beverages |
| ACCOMMODATION | Lodging costs |
| TRANSPORTATION | Travel, shuttles, gas |
| ACTIVITIES | Entertainment, tours, games |
| DECORATIONS | Decorations and setup |
| SUPPLIES | General supplies |
| SERVICES | Hired services (DJ, photographer) |
| OTHER | Other expenses |

### SplitMethod
**Purpose**: How expense is divided

| Value | Description | Example |
|-------|-------------|---------|
| EQUAL | Split equally among all | €450 ÷ 30 people = €15 each |
| BY_FAMILY | Split by family units | 10 families = €45 per family |
| BY_ATTENDANCE | Split by actual attendance days | 3 days vs 2 days = different amounts |
| BY_ADULT | Adults pay full, children pay half | Adult: €15, Child: €7.50 |
| BY_USAGE | Split by who used resource | Only people who stayed in paid accommodation |
| CUSTOM | Custom split defined by organizer | Specific amounts per person |

### PaymentStatus
**Purpose**: Status of payment from guest

| Value | Description |
|-------|-------------|
| PENDING | Not yet paid |
| PARTIAL | Partially paid |
| PAID | Fully paid |
| REFUNDED | Payment refunded |
| WAIVED | Payment waived by organizer |

### PaymentMethod
**Purpose**: How payment was made

| Value | Description |
|-------|-------------|
| CASH | Cash payment |
| BANK_TRANSFER | Bank transfer/wire |
| CHECK | Check/cheque |
| MOBILE_PAYMENT | Venmo, PayPal, Zelle, etc. |
| CREDIT_CARD | Credit/debit card |
| OTHER | Other method |

---

## Notifications

### NotificationType
**Purpose**: Type of notification sent

| Value | Description |
|-------|-------------|
| INVITATION | New event invitation |
| REMINDER | RSVP reminder |
| DEADLINE_WARNING | Deadline approaching |
| DEADLINE_PASSED | Deadline has passed |
| RSVP_CONFIRMATION | RSVP submitted confirmation |
| RSVP_CHANGED | RSVP was modified |
| ACCOMMODATION_CONFIRMED | Bed booking confirmation |
| PAYMENT_DUE | Payment reminder |
| PAYMENT_RECEIVED | Payment confirmed |
| EVENT_UPDATE | Event details changed |
| ANNOUNCEMENT | General announcement from organizer |

### NotificationChannel
**Purpose**: How notification is delivered

| Value | Description |
|-------|-------------|
| EMAIL | Email notification |
| SMS | SMS/text message |
| PUSH | Mobile app push notification |
| IN_APP | In-app notification |

### NotificationPriority
**Purpose**: Urgency of notification

| Value | Description | Behavior |
|-------|-------------|----------|
| LOW | Informational | Can be batched/delayed |
| NORMAL | Standard | Send normally |
| HIGH | Important | Send immediately |
| URGENT | Critical | Send all channels + alert |

---

## Usage Guidelines

### Extending Enums
When adding new values:
1. Add to this documentation
2. Update database migrations
3. Update UI dropdowns
4. Add translations if multi-language
5. Update validation logic
6. Write tests for new values

### Backward Compatibility
- Never remove enum values that are in use
- Add deprecation notice before removal
- Provide migration path for deprecated values

---

## Related Documentation
- [Value Objects](./value-objects/README.md) - Value objects that use these enums
- [Entities](./README.md) - Domain entities that use these enums
- [Event Storming Workshop](./event-storming-workshop.md) - Business rules involving enum transitions
