# ApplicationSettings Entity

## Overview
The ApplicationSettings entity stores global configuration that applies across all events and users in the Hestia installation. It is a singleton — exactly one instance exists per installation, created on system initialization with default values and never deleted. The primary business driver for this entity is HS-11 (Reminder Fatigue resolution).

## Attributes

| Name | Type | Required | Default | Constraints | Description |
|------|------|----------|---------|-------------|-------------|
| id | [ApplicationSettingsId](../value-objects/application-settings-id.md) | Yes | Auto-generated | Unique identifier | Primary key |
| maxReminderCount | Integer | Yes | 3 | 1–10 | Maximum number of automated reminders the system will send per RSVP cycle per event; applies globally across all events |
| reminderUrgentOverrideEnabled | Boolean | Yes | true | - | When true, organizers can send urgent communications that bypass individual user reminder opt-outs |
| defaultLateRsvpWindowDays | Integer | Yes | 7 | 1–30 | Default late RSVP window pre-filled when creating a new event; can be overridden per event |
| defaultAgeTierConfig | JSON | Yes | See schema | Valid schema | Default age tier configuration pre-filled when creating a new event; see event.ageTierConfig for schema |
| createdAt | DateTime | Yes | Auto-generated | - | Record creation timestamp |
| updatedAt | DateTime | Yes | Auto-generated | - | Last modification timestamp |

## States/Lifecycle

This entity has no lifecycle states — it is always active.

## Business Rules

### BR-AS-001: Singleton
- Only one ApplicationSettings record exists per Hestia installation
- Created automatically on system initialization with default values
- Never deleted

### BR-AS-002: Max Reminder Count
- `maxReminderCount` caps the total number of automated reminders sent per guest per RSVP cycle
- This global cap cannot be exceeded by any individual event configuration
- Range: 1–10; default: 3

### BR-AS-003: Urgent Override
- When `reminderUrgentOverrideEnabled = true`, organizers can send one-time urgent communications that bypass a user's reminder opt-out
- This override does not permanently change the user's notification preferences
- See [BR-U-009](./user.md) for the user-side opt-out rule

### BR-AS-004: Default Event Config
- `defaultLateRsvpWindowDays` and `defaultAgeTierConfig` are pre-populated into the new event form as defaults
- The organizer can override these values per event at creation time or later
- Changing these defaults does not retroactively affect existing events

## Relationships

- **ApplicationSettings → Event**: Read by Event to pre-populate default values on creation
- **ApplicationSettings → ReminderService**: Read by ReminderService to enforce the max reminder cap and check the urgent override flag

## Domain Events

### ApplicationSettingsUpdated
```json
{
  "eventType": "ApplicationSettingsUpdated",
  "aggregateId": "as-00000000-0000-0000-0000-000000000001",
  "timestamp": "2024-02-20T10:00:00Z",
  "data": {
    "settingsId": "as-00000000-0000-0000-0000-000000000001",
    "changedFields": ["maxReminderCount"],
    "changes": {
      "maxReminderCount": { "old": 3, "new": 5 }
    }
  }
}
```

## JSON Example

```json
{
  "id": "as-00000000-0000-0000-0000-000000000001",
  "maxReminderCount": 3,
  "reminderUrgentOverrideEnabled": true,
  "defaultLateRsvpWindowDays": 7,
  "defaultAgeTierConfig": {
    "freeTierMaxAge": 5,
    "childTierMaxAge": 11,
    "childCostPercentage": 50
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-02-20T10:00:00Z"
}
```

## Implementation Notes

### Database Schema

> **VO mapping note**: The `id` UUID column maps 1:1 to [ApplicationSettingsId](../value-objects/application-settings-id.md). This is a domain-layer typing concern only — the SQL column type stays `UUID`.
```sql
CREATE TABLE application_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  max_reminder_count INTEGER NOT NULL DEFAULT 3 CHECK (max_reminder_count BETWEEN 1 AND 10),
  reminder_urgent_override_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  default_late_rsvp_window_days INTEGER NOT NULL DEFAULT 7 CHECK (default_late_rsvp_window_days BETWEEN 1 AND 30),
  default_age_tier_config JSONB NOT NULL DEFAULT '{"freeTierMaxAge":5,"childTierMaxAge":11,"childCostPercentage":50}',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- Seed the singleton on system init
INSERT INTO application_settings DEFAULT VALUES;
```

### Singleton Enforcement
- The table has no uniqueness constraint beyond the primary key; enforce the singleton at the application layer (prevent INSERT if a row already exists)
- Alternatively, use a trigger or a partial unique index on a constant expression to enforce at the database layer

### Caching Strategy
- Cache the singleton record (TTL: 5 minutes)
- Invalidate on `ApplicationSettingsUpdated` event
- All services reading these settings should use the cache to avoid per-request DB reads

## Related Entities
- [Event](./event.md) - Reads default values (lateRsvpWindowDays, ageTierConfig) from ApplicationSettings on creation
- [User](./user.md) - User reminder opt-out interacts with reminderUrgentOverrideEnabled (see BR-U-009)

## Related Value Objects
- [ApplicationSettingsId](../value-objects/application-settings-id.md) - `id`
