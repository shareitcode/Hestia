# User Entity

## Overview
The User entity represents a person who can participate in cousinade events, either as an organizer or family member. Users are the primary actors in the system, managing their profiles, RSVPs, accommodations, meal preferences, and expense contributions.

## Attributes

| Name | Type | Required | Default | Constraints | Description |
|------|------|----------|---------|-------------|-------------|
| id | [UserId](../value-objects/user-id.md) | Yes | Auto-generated | Unique identifier | Primary key |
| contactInfo | [ContactInfo](../value-objects/contact-info.md) | Yes | - | `email` unique across users (BR-U-001) | Email and/or phone, with preferred contact method |
| firstName | String | Yes | - | 1-100 chars | User's first name |
| lastName | String | Yes | - | 1-100 chars | User's last name |
| password | String | Yes | - | Hashed | Encrypted password |
| profileImage | String | No | null | Valid URL | Profile picture URL |
| dateOfBirth | Date | No | null | Past date | Birth date |
| role | Enum | Yes | FAMILY_MEMBER | ORGANIZER, FAMILY_MEMBER, GUEST | User role |
| status | Enum | Yes | ACTIVE | See States | Account status |
| dietaryRestrictions | [DietaryRestriction](../value-objects/dietary-restriction.md)[] | No | [] | Max 20 items | List of dietary patterns/preferences |
| allergens | [AllergenInfo](../value-objects/allergen-info.md)[] | No | [] | Max 20 items | Known food allergens with severity |
| accessibilityNeeds | [AccessibilityNeeds](../value-objects/accessibility-needs.md) | No | null | - | Special accessibility requirements |
| preferredLanguage | String | No | 'en' | ISO 639-1 code | UI language preference |
| notificationPreferences | JSON | No | Default prefs | Valid schema | Notification settings — includes reminder opt-out flag; see BR-U-009 |
| createdAt | DateTime | Yes | Current time | - | Account creation timestamp |
| updatedAt | DateTime | Yes | Current time | - | Last modification timestamp |
| lastLoginAt | DateTime | No | null | - | Last successful login |
| emailVerified | Boolean | Yes | false | - | Verification status of `contactInfo.email` |
| phoneVerified | Boolean | Yes | false | - | Verification status of `contactInfo.phone` |

## States/Lifecycle

```
PENDING → ACTIVE → INACTIVE
            ↓
         SUSPENDED
```

### State Definitions
- **PENDING**: Account created but email not verified
- **ACTIVE**: Fully active account with verified email
- **INACTIVE**: User deactivated their account (soft delete)
- **SUSPENDED**: Account suspended by admin (violation)

### State Transitions
- PENDING → ACTIVE: When email is verified
- ACTIVE → INACTIVE: User deactivates account
- ACTIVE → SUSPENDED: Admin suspension
- SUSPENDED → ACTIVE: Admin reinstates account
- INACTIVE → ACTIVE: User reactivates account (within 90 days)

## Business Rules

### BR-U-001: Email Uniqueness
- Email addresses must be unique across all users
- Case-insensitive comparison
- Email format validation required

### BR-U-002: Password Security
- Minimum 8 characters
- Must contain: uppercase, lowercase, number, special character
- Hashed using bcrypt or Argon2
- Never store plain text passwords

### BR-U-003: Age Verification
- Users under 13 require parental consent
- dateOfBirth used for age calculation
- Age affects meal portion calculations (child vs. adult)

### BR-U-004: Role Assignment
- Default role: FAMILY_MEMBER
- ORGANIZER role assigned by existing organizers or admin
- GUEST role for non-family members (limited access)
- Users can have multiple roles across different events

### BR-U-005: Profile Completeness
- Minimum for RSVP: firstName, lastName, email (verified)
- Recommended: phone, dateOfBirth, dietary restrictions
- Complete profile increases organizer's ability to plan
- Profile-level dietaryRestrictions and allergens are **pre-filled** in the RSVP form for each new event — the user must explicitly review and confirm (or update) them before submitting their RSVP

### BR-U-006: Data Privacy
- Users can view/export their personal data (GDPR)
- Account deletion: soft delete with 90-day recovery period
- After 90 days: hard delete with anonymization of historical records

### BR-U-007: Guest Management
- Family members can invite guests (partners, children, friends)
- Guests are linked to the inviting family member (host)
- Guest access limited to events they're invited to
- Two invitation modes: **Direct** (guest has email, receives system invitation, submits own RSVP) or **Proxy** (host family member submits RSVP on guest's behalf)
- See [Guest entity](./guest.md) for full guest model

### BR-U-008: Dietary Restrictions Pre-fill
- dietaryRestrictions and allergens are stored at the user profile level
- When a user opens an RSVP form for a new event, these fields are pre-populated from their profile
- The user must explicitly confirm or modify the values before submitting — there is no silent carry-over
- This ensures up-to-date dietary information for each event without requiring users to re-enter from scratch

### BR-U-009: Reminder Notification Opt-Out
- Users can opt out of automated reminders by setting notificationPreferences.email.reminders = false (or equivalent per channel)
- The opt-out is respected by the reminder system for automated scheduled reminders
- The organizer can override the opt-out for urgent communications (one-time override, not a permanent change to the user's preference)
- Users can always update their notification preferences from their profile settings

## Relationships

### One-to-Many
- **User → Events** (as organizer): User can organize multiple events
- **User → Invitations**: User can receive multiple invitations
- **User → RSVPs**: User can have multiple RSVP records
- **User → Expenses**: User can record multiple expenses
- **User → Guests**: Family member can invite multiple guests

### Many-to-Many
- **User ↔ Events** (as co-organizer): Through co_organizers join table
- **User ↔ Events** (as attendee): Through RSVP relationship
- **User ↔ Accommodations**: Through accommodation bookings

### Many-to-One
- **Guest → User** (host): Guests belong to a family member

## Calculated Fields

### fullName
- Concatenation of firstName and lastName
- Calculation: `firstName + ' ' + lastName`

### age
- Calculated from dateOfBirth
- Calculation: `YEAR(CURRENT_DATE) - YEAR(dateOfBirth)`
- Null if dateOfBirth not provided

### isAdult
- Boolean based on age
- Calculation: `age >= 18`
- Used for meal portioning and accommodation rules

### eventsOrganizedCount
- Total events user has organized
- Calculation: `COUNT(events) WHERE organizerId = user.id`

### eventsAttendedCount
- Total events with ACCEPTED or LATE_RESPONSE RSVP
- Calculation: `COUNT(rsvps) WHERE userId = user.id AND status IN ('ACCEPTED', 'LATE_RESPONSE')`

### upcomingEventsCount
- Events user is attending that haven't ended
- Calculation: `COUNT(events) JOIN rsvps WHERE endDate >= TODAY`

### profileCompleteness
- Percentage of profile fields completed
- Calculation: `(filledFields / totalRecommendedFields) * 100`
- Minimum fields: 5, Recommended: 12

## Validation Rules

### VR-U-001: Email Validation
- `contactInfo.email` required for User (at least one contact method enforced by [ContactInfo](../value-objects/contact-info.md); email is always populated for Users)
- Must match RFC 5322 email format
- Max length: 254 characters
- Lowercase normalization recommended
- Unique across all users (case-insensitive) — BR-U-001

### VR-U-002: Phone Validation
- `contactInfo.phone` optional but recommended
- If provided: valid E.164 format (+33612345678)
- Country code required
- Validated but not verified by default

### VR-U-003: Name Validation
- firstName and lastName required
- Each: 1-100 characters
- Letters, hyphens, apostrophes, spaces allowed
- No numbers or special characters except ' and -

### VR-U-004: Password Validation
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one digit
- At least one special character (!@#$%^&*)
- Max length: 128 characters

### VR-U-005: Date of Birth Validation
- Must be a valid past date
- Maximum age: 120 years (sanity check)
- Minimum age: No restriction (parental consent handled separately)

### VR-U-006: Dietary Restrictions Validation
- `dietaryRestrictions`: array of [DietaryRestriction](../value-objects/dietary-restriction.md), max 20 items
- `allergens`: array of [AllergenInfo](../value-objects/allergen-info.md), max 20 items
- Each restriction/allergen validated per its value object rules
- Predefined enum values (DietaryType, AllergenType) + OTHER for custom cases

### VR-U-007: Profile Image Validation
- If provided: valid HTTP(S) URL
- Recommended: max 2MB, 400x400px
- Supported formats: jpg, png, webp

## Domain Events

### UserRegistered
```json
{
  "eventType": "UserRegistered",
  "aggregateId": "uuid",
  "timestamp": "2024-02-20T10:00:00Z",
  "data": {
    "userId": "uuid",
    "contactInfo": {
      "email": "john.doe@example.com",
      "preferredMethod": "EMAIL"
    },
    "firstName": "John",
    "lastName": "Doe",
    "role": "FAMILY_MEMBER"
  }
}
```

### EmailVerified
```json
{
  "eventType": "EmailVerified",
  "aggregateId": "uuid",
  "timestamp": "2024-02-20T10:15:00Z",
  "data": {
    "userId": "uuid",
    "email": "john.doe@example.com"
  }
}
```

### ProfileUpdated
```json
{
  "eventType": "ProfileUpdated",
  "aggregateId": "uuid",
  "timestamp": "2024-02-20T11:00:00Z",
  "data": {
    "userId": "uuid",
    "updatedFields": ["contactInfo.phone", "dietaryRestrictions"],
    "dietaryRestrictions": [
      { "type": "VEGETARIAN", "severity": "INFO" },
      { "type": "LACTOSE_INTOLERANT", "severity": "WARNING" }
    ]
  }
}
```

### UserRoleChanged
```json
{
  "eventType": "UserRoleChanged",
  "aggregateId": "uuid",
  "timestamp": "2024-02-20T14:00:00Z",
  "data": {
    "userId": "uuid",
    "previousRole": "FAMILY_MEMBER",
    "newRole": "ORGANIZER",
    "changedBy": "admin-uuid"
  }
}
```

### UserDeactivated
```json
{
  "eventType": "UserDeactivated",
  "aggregateId": "uuid",
  "timestamp": "2024-06-15T09:30:00Z",
  "data": {
    "userId": "uuid",
    "reason": "user_requested",
    "recoveryDeadline": "2024-09-15T09:30:00Z"
  }
}
```

## JSON Examples

### Complete User Profile (Active)
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "contactInfo": {
    "email": "marie.dupont@example.com",
    "phone": "+33612345678",
    "preferredMethod": "EMAIL"
  },
  "firstName": "Marie",
  "lastName": "Dupont",
  "profileImage": "https://example.com/profiles/marie-dupont.jpg",
  "dateOfBirth": "1985-06-15",
  "role": "ORGANIZER",
  "status": "ACTIVE",
  "dietaryRestrictions": [
    { "type": "VEGETARIAN", "severity": "INFO" },
    { "type": "GLUTEN_FREE", "severity": "CRITICAL" }
  ],
  "allergens": [
    { "type": "PEANUTS", "severity": "CRITICAL" },
    { "type": "SHELLFISH", "severity": "WARNING" }
  ],
  "accessibilityNeeds": {
    "mobilityAssistance": true,
    "medicalNeeds": null,
    "other": null
  },
  "preferredLanguage": "fr",
  "notificationPreferences": {
    "email": {
      "invitations": true,
      "reminders": true,
      "updates": true,
      "digest": "daily"
    },
    "sms": {
      "urgentOnly": true
    },
    "push": {
      "enabled": true,
      "quietHours": {
        "start": "22:00",
        "end": "08:00"
      }
    }
  },
  "createdAt": "2024-01-10T14:30:00Z",
  "updatedAt": "2024-02-18T16:45:00Z",
  "lastLoginAt": "2024-02-20T08:15:00Z",
  "emailVerified": true,
  "phoneVerified": true
}
```

### Minimal User Profile (Pending)
```json
{
  "id": "b2c3d4e5-f6a7-8901-bcde-f2345678901a",
  "contactInfo": {
    "email": "pierre.martin@example.com",
    "preferredMethod": "EMAIL"
  },
  "firstName": "Pierre",
  "lastName": "Martin",
  "role": "FAMILY_MEMBER",
  "status": "PENDING",
  "dietaryRestrictions": [],
  "allergens": [],
  "preferredLanguage": "fr",
  "notificationPreferences": {
    "email": {
      "invitations": true,
      "reminders": true,
      "updates": true,
      "digest": "weekly"
    },
    "sms": {
      "urgentOnly": false
    },
    "push": {
      "enabled": false
    }
  },
  "createdAt": "2024-02-20T09:00:00Z",
  "updatedAt": "2024-02-20T09:00:00Z",
  "lastLoginAt": null,
  "emailVerified": false,
  "phoneVerified": false
}
```

### Guest User
```json
{
  "id": "c3d4e5f6-a7b8-9012-cdef-34567890123b",
  "contactInfo": {
    "email": "guest.partner@example.com",
    "preferredMethod": "EMAIL"
  },
  "firstName": "Sophie",
  "lastName": "Bernard",
  "role": "GUEST",
  "status": "ACTIVE",
  "dietaryRestrictions": [
    { "type": "VEGAN", "severity": "INFO" }
  ],
  "allergens": [],
  "preferredLanguage": "fr",
  "createdAt": "2024-02-15T11:20:00Z",
  "updatedAt": "2024-02-15T11:20:00Z",
  "emailVerified": true,
  "phoneVerified": false,
  "hostUserId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

## Implementation Notes

### Database Schema
> `contactInfo`, `dietaryRestrictions`, `allergens`, and `accessibilityNeeds` are value objects at the domain layer. EF Core maps `contactInfo` to normalized columns (owned type) and the collections/`accessibilityNeeds` to JSONB, shown below as their persisted shape.
> **VO mapping note**: The `id` UUID column maps 1:1 to [UserId](../value-objects/user-id.md). This is a domain-layer typing concern only — the SQL column type stays `UUID`.
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(254) NOT NULL UNIQUE,
  phone VARCHAR(20),
  preferred_contact_method VARCHAR(10) NOT NULL DEFAULT 'EMAIL',
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  profile_image VARCHAR(1000),
  date_of_birth DATE,
  role VARCHAR(20) NOT NULL DEFAULT 'FAMILY_MEMBER',
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  dietary_restrictions JSONB NOT NULL DEFAULT '[]',
  allergens JSONB NOT NULL DEFAULT '[]',
  accessibility_needs JSONB,
  preferred_language VARCHAR(5) NOT NULL DEFAULT 'en',
  notification_preferences JSONB NOT NULL DEFAULT '{"email":{"invitations":true,"reminders":true,"updates":true,"digest":"weekly"},"sms":{"urgentOnly":false},"push":{"enabled":false}}',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
  host_user_id UUID REFERENCES users(id),
  deleted_at TIMESTAMP,
  CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'),
  CONSTRAINT valid_preferred_contact_method CHECK (preferred_contact_method IN ('EMAIL', 'PHONE', 'BOTH')),
  CONSTRAINT valid_role CHECK (role IN ('ORGANIZER', 'FAMILY_MEMBER', 'GUEST')),
  CONSTRAINT valid_status CHECK (status IN ('PENDING', 'ACTIVE', 'INACTIVE', 'SUSPENDED')),
  CONSTRAINT valid_language CHECK (preferred_language ~ '^[a-z]{2}$')
);

CREATE UNIQUE INDEX idx_users_email_active ON users(LOWER(email)) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_host ON users(host_user_id) WHERE host_user_id IS NOT NULL;
CREATE INDEX idx_users_created ON users(created_at);
```

### Security Considerations
- **Password Hashing**: Use bcrypt with cost factor 12+ or Argon2id
- **Session Management**: JWT tokens with 1-hour expiration, refresh tokens with 30-day expiration
- **Email Verification**: Generate secure tokens (32+ bytes), expire after 24 hours
- **Password Reset**: Secure token-based flow, expire tokens after 1 hour
- **Rate Limiting**: Limit login attempts (5 per 15 minutes per IP)
- **2FA Support**: Optional TOTP-based two-factor authentication

### Privacy & GDPR Compliance
- **Data Minimization**: Only collect necessary information
- **Consent Management**: Track consent for data processing
- **Right to Access**: Users can download their data
- **Right to Erasure**: Soft delete with anonymization
- **Data Portability**: Export in JSON format
- **Data Retention**: 90-day soft delete period, then anonymization

### Caching Strategy
- Cache user profiles (TTL: 15 minutes)
- Cache user permissions (TTL: 5 minutes)
- Invalidate on profile updates or role changes
- Use Redis for session storage

### Performance Considerations
- Index frequently queried fields (email, role, status)
- Denormalize full name for search performance
- Use connection pooling for database access
- Implement pagination for user lists (25-50 per page)

## Related Entities
- [Event](./event.md) - Events organized or attended by users
- [Invitation](./invitation.md) - Invitations sent to users
- [RSVP](./rsvp.md) - User responses to invitations
- [Accommodation](./accommodation.md) - Lodging booked by users
- [Meal](./meal.md) - Meal preferences and voting
- [Expense](./expense.md) - Expenses paid by users

## Related Value Objects
- [ContactInfo](../value-objects/contact-info.md) - `contactInfo`
- [DietaryRestriction](../value-objects/dietary-restriction.md) - `dietaryRestrictions`
- [AllergenInfo](../value-objects/allergen-info.md) - `allergens`
- [AccessibilityNeeds](../value-objects/accessibility-needs.md) - `accessibilityNeeds`
- [UserId](../value-objects/user-id.md) - `id`
