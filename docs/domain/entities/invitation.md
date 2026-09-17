# Invitation Entity

## Overview
The Invitation entity represents a formal request sent to a user to participate in a cousinade event. It serves as the initial touchpoint between the event organizer and potential attendees, containing event details, access credentials, and tracking invitation status throughout the RSVP lifecycle.

## Attributes

| Name | Type | Required | Default | Constraints | Description |
|------|------|----------|---------|-------------|-------------|
| id | [InvitationId](../value-objects/invitation-id.md) | Yes | Auto-generated | Unique identifier | Primary key |
| eventId | [EventId](../value-objects/event-id.md) | Yes | - | Valid Event ID | Associated event |
| userId | [UserId](../value-objects/user-id.md) | Yes | - | Valid User ID | Invited user |
| invitedBy | [UserId](../value-objects/user-id.md) | Yes | - | Valid User ID | Organizer who sent invitation |
| status | Enum | Yes | SENT | See States | Invitation lifecycle status |
| invitationToken | String | Yes | Auto-generated | Unique, 32+ chars | Secure access token for RSVP link |
| customMessage | String | No | null | Max 1000 chars | Personalized invitation message |
| sentAt | DateTime | Yes | Current time | - | When invitation was sent |
| viewedAt | DateTime | No | null | - | When recipient viewed invitation |
| respondedAt | DateTime | No | null | - | When recipient responded |
| reminderCount | Integer | Yes | 0 | >= 0 | Number of reminders sent |
| lastReminderAt | DateTime | No | null | - | Last reminder timestamp |
| deliveryMethod | Enum | Yes | EMAIL | EMAIL, SMS, BOTH | How invitation was delivered |
| deliveryStatus | JSON | No | {} | Valid schema | Delivery tracking details |
| allowsPlusOnes | Boolean | Yes | true | - | Can invitee bring guests |
| maxGuests | Integer | No | null | >= 0 | Maximum number of guests allowed |
| invitationType | Enum | Yes | FAMILY | FAMILY, GUEST, PLUS_ONE | Type of invitation |
| createdAt | DateTime | Yes | Current time | - | Creation timestamp |
| updatedAt | DateTime | Yes | Current time | - | Last modification timestamp |

## States/Lifecycle

```
DRAFT → SENT → VIEWED → RESPONDED
         ↓        ↓
      BOUNCED  EXPIRED
         ↓
     CANCELLED
```

### State Definitions
- **DRAFT**: Invitation created but not yet sent (for batch operations)
- **SENT**: Invitation delivered to recipient
- **VIEWED**: Recipient opened the invitation
- **RESPONDED**: Recipient submitted RSVP (creates RSVP record)
- **BOUNCED**: Delivery failed (invalid email/phone)
- **EXPIRED**: RSVP deadline passed without response (becomes NO_RESPONSE)
- **CANCELLED**: Invitation revoked by organizer

### State Transitions
- DRAFT → SENT: When invitation is delivered
- SENT → VIEWED: When recipient opens invitation link
- VIEWED → RESPONDED: When recipient submits RSVP
- SENT → BOUNCED: When delivery fails
- SENT/VIEWED → EXPIRED: At RSVP deadline if no response
- SENT/VIEWED/EXPIRED → RESPONDED: Late response allowed anytime
- Any → CANCELLED: Organizer cancels invitation

## Business Rules

### BR-I-001: Unique Invitations
- One invitation per user per event
- Cannot create duplicate invitations
- Exception: Cancelled invitations can be recreated

### BR-I-002: Invitation Token Security
- Token must be cryptographically secure (32+ bytes)
- Must be unique across all invitations
- Single-use or time-limited access
- Should expire after event completion

### BR-I-003: RSVP Deadline Enforcement
- Deadline inherited from Event entity
- Automatic status change to EXPIRED at deadline
- Late responses still accepted (creates LATE_RESPONSE RSVP)
- No penalty for late responses

### BR-I-004: Reminder Schedule
- Automatic reminders configured at event level
- Default: 14 days, 7 days, 3 days before deadline
- Only sent to SENT or VIEWED status (not RESPONDED)
- Track reminder count to prevent spam
- Stop reminders once user responds

### BR-I-005: Delivery Method Selection
- EMAIL: Requires valid verified email
- SMS: Requires valid phone number
- BOTH: Requires both email and phone
- Failed delivery → BOUNCED status

### BR-I-006: Guest Invitation Rules
- allowsPlusOnes determines if invitee can bring guests
- maxGuests limits number of additional guests
- Default maxGuests: null (unlimited within reason)
- Organizer can set per-invitation or event-wide limits

### BR-I-007: Invitation Types
- **FAMILY**: Direct family member invitation
- **GUEST**: Guest invited by family member
- **PLUS_ONE**: Additional guest (partner, child, friend)
- Type affects priority and access levels

## Relationships

### Many-to-One
- **Invitation → Event**: Many invitations belong to one event
- **Invitation → User** (recipient): Many invitations for one user
- **Invitation → User** (sender): Many invitations sent by one organizer

### One-to-One
- **Invitation → RSVP**: One invitation results in one RSVP response

### One-to-Many
- **Invitation → Reminders**: One invitation can have multiple reminder records (audit trail)

## Calculated Fields

### isExpired
- Check if RSVP deadline has passed
- Calculation: `event.rsvpDeadline < CURRENT_TIMESTAMP`
- Boolean value

### daysUntilDeadline
- Days remaining until RSVP deadline
- Calculation: `DAYS_BETWEEN(CURRENT_DATE, event.rsvpDeadline)`
- Negative if past deadline

### hasResponded
- Boolean indicating if RSVP was submitted
- Calculation: `status = 'RESPONDED'`
- Equivalent to checking if RSVP record exists

### viewedWithinHours
- Hours between sent and viewed
- Calculation: `HOURS_BETWEEN(sentAt, viewedAt)`
- Null if not yet viewed

### responseTime
- Time taken to respond after viewing
- Calculation: `HOURS_BETWEEN(viewedAt, respondedAt)`
- Null if not responded

### invitationUrl
- Full URL for invitation access
- Format: `https://app.hestia.com/invitations/{invitationToken}`
- Generated dynamically

## Validation Rules

### VR-I-001: Event Validation
- eventId must reference valid active event
- Event must not be CANCELLED or ARCHIVED
- Event rsvpDeadline must be in the future (for new invitations)

### VR-I-002: User Validation
- userId must reference valid active user
- User status must be ACTIVE or PENDING
- Cannot invite SUSPENDED or INACTIVE users

### VR-I-003: Custom Message Validation
- Optional field
- Max length: 1000 characters
- Should not contain malicious content (XSS prevention)
- Plain text only, no HTML

### VR-I-004: Token Validation
- Must be unique across all invitations
- Minimum 32 characters
- URL-safe characters only
- Cryptographically random (UUID or secure random string)

### VR-I-005: Delivery Method Validation
- EMAIL: Requires user.email and user.emailVerified = true
- SMS: Requires user.phone
- BOTH: Requires both email and phone
- Validation before sending

### VR-I-006: Guest Limit Validation
- If maxGuests set, must be >= 0
- maxGuests cannot exceed event maxAttendees
- allowsPlusOnes must be true if maxGuests > 0

## Domain Events

### InvitationSent
```json
{
  "eventType": "InvitationSent",
  "aggregateId": "uuid",
  "timestamp": "2024-02-20T10:00:00Z",
  "data": {
    "invitationId": "uuid",
    "eventId": "uuid",
    "userId": "uuid",
    "invitedBy": "uuid",
    "deliveryMethod": "EMAIL",
    "rsvpDeadline": "2024-06-28T23:59:59Z"
  }
}
```

### InvitationViewed
```json
{
  "eventType": "InvitationViewed",
  "aggregateId": "uuid",
  "timestamp": "2024-02-21T14:30:00Z",
  "data": {
    "invitationId": "uuid",
    "userId": "uuid",
    "hoursAfterSent": 28.5,
    "userAgent": "Mozilla/5.0...",
    "ipAddress": "192.168.1.100"
  }
}
```

### InvitationResponded
```json
{
  "eventType": "InvitationResponded",
  "aggregateId": "uuid",
  "timestamp": "2024-02-22T09:15:00Z",
  "data": {
    "invitationId": "uuid",
    "userId": "uuid",
    "rsvpId": "uuid",
    "response": "ACCEPTED",
    "responseTime": {
      "hoursAfterSent": 47.25,
      "hoursAfterViewed": 18.75
    },
    "beforeDeadline": true
  }
}
```

### ReminderSent
```json
{
  "eventType": "ReminderSent",
  "aggregateId": "uuid",
  "timestamp": "2024-06-14T09:00:00Z",
  "data": {
    "invitationId": "uuid",
    "userId": "uuid",
    "reminderType": "AUTOMATIC",
    "reminderCount": 1,
    "daysBeforeDeadline": 14,
    "deliveryMethod": "EMAIL"
  }
}
```

### InvitationBounced
```json
{
  "eventType": "InvitationBounced",
  "aggregateId": "uuid",
  "timestamp": "2024-02-20T10:05:00Z",
  "data": {
    "invitationId": "uuid",
    "userId": "uuid",
    "deliveryMethod": "EMAIL",
    "bounceReason": "Invalid email address",
    "errorCode": "550"
  }
}
```

### InvitationExpired
```json
{
  "eventType": "InvitationExpired",
  "aggregateId": "uuid",
  "timestamp": "2024-06-29T00:00:00Z",
  "data": {
    "invitationId": "uuid",
    "userId": "uuid",
    "eventId": "uuid",
    "remindersSent": 3,
    "wasViewed": true
  }
}
```

## JSON Examples

### Complete Invitation (Sent)
```json
{
  "id": "inv-12345678-1234-5678-1234-567812345678",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "userId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "invitedBy": "organizer-uuid-1234-5678-9012-345678901234",
  "status": "SENT",
  "invitationToken": "a7b8c9d0e1f2g3h4i5j6k7l8m9n0o1p2",
  "customMessage": "Dear Marie, we'd love to have you join us for our annual summer reunion! It's going to be a wonderful weekend with the whole family. Please RSVP by June 28th.",
  "sentAt": "2024-02-20T10:00:00Z",
  "viewedAt": null,
  "respondedAt": null,
  "reminderCount": 0,
  "lastReminderAt": null,
  "deliveryMethod": "EMAIL",
  "deliveryStatus": {
    "email": {
      "sent": true,
      "delivered": true,
      "timestamp": "2024-02-20T10:00:15Z",
      "provider": "OVH",
      "messageId": "msg_abc123"
    }
  },
  "allowsPlusOnes": true,
  "maxGuests": 4,
  "invitationType": "FAMILY",
  "createdAt": "2024-02-20T09:55:00Z",
  "updatedAt": "2024-02-20T10:00:15Z"
}
```

### Responded Invitation
```json
{
  "id": "inv-23456789-2345-6789-2345-678923456789",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "userId": "b2c3d4e5-f6a7-8901-bcde-f2345678901a",
  "invitedBy": "organizer-uuid-1234-5678-9012-345678901234",
  "status": "RESPONDED",
  "invitationToken": "b8c9d0e1f2g3h4i5j6k7l8m9n0o1p2q3",
  "customMessage": null,
  "sentAt": "2024-02-20T10:00:00Z",
  "viewedAt": "2024-02-21T14:30:00Z",
  "respondedAt": "2024-02-22T09:15:00Z",
  "reminderCount": 0,
  "lastReminderAt": null,
  "deliveryMethod": "BOTH",
  "deliveryStatus": {
    "email": {
      "sent": true,
      "delivered": true,
      "timestamp": "2024-02-20T10:00:10Z"
    },
    "sms": {
      "sent": true,
      "delivered": true,
      "timestamp": "2024-02-20T10:00:12Z"
    }
  },
  "allowsPlusOnes": true,
  "maxGuests": 2,
  "invitationType": "FAMILY",
  "createdAt": "2024-02-20T09:55:00Z",
  "updatedAt": "2024-02-22T09:15:00Z"
}
```

### Expired Invitation (No Response)
```json
{
  "id": "inv-34567890-3456-7890-3456-789034567890",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "userId": "c3d4e5f6-a7b8-9012-cdef-34567890123b",
  "invitedBy": "organizer-uuid-1234-5678-9012-345678901234",
  "status": "EXPIRED",
  "invitationToken": "c9d0e1f2g3h4i5j6k7l8m9n0o1p2q3r4",
  "customMessage": null,
  "sentAt": "2024-02-20T10:00:00Z",
  "viewedAt": "2024-02-25T16:45:00Z",
  "respondedAt": null,
  "reminderCount": 3,
  "lastReminderAt": "2024-06-25T09:00:00Z",
  "deliveryMethod": "EMAIL",
  "deliveryStatus": {
    "email": {
      "sent": true,
      "delivered": true,
      "timestamp": "2024-02-20T10:00:08Z"
    }
  },
  "allowsPlusOnes": true,
  "maxGuests": null,
  "invitationType": "FAMILY",
  "createdAt": "2024-02-20T09:55:00Z",
  "updatedAt": "2024-06-29T00:00:00Z"
}
```

## Implementation Notes

### Database Schema

> **VO mapping note**: `id`/`*_id` UUID columns map 1:1 to the Identity Value Objects in [Related Value Objects](#related-value-objects) (e.g. `id` → `InvitationId`, `event_id` → `EventId`, `user_id`/`invited_by` → `UserId`). This is a domain-layer typing concern only — the SQL column type stays `UUID`.
```sql
CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  invited_by UUID NOT NULL REFERENCES users(id),
  status VARCHAR(20) NOT NULL DEFAULT 'SENT',
  invitation_token VARCHAR(64) NOT NULL UNIQUE,
  custom_message TEXT,
  sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  viewed_at TIMESTAMP,
  responded_at TIMESTAMP,
  reminder_count INTEGER NOT NULL DEFAULT 0,
  last_reminder_at TIMESTAMP,
  delivery_method VARCHAR(10) NOT NULL DEFAULT 'EMAIL',
  delivery_status JSONB NOT NULL DEFAULT '{}',
  allows_plus_ones BOOLEAN NOT NULL DEFAULT TRUE,
  max_guests INTEGER,
  invitation_type VARCHAR(20) NOT NULL DEFAULT 'FAMILY',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_invitation_per_user_event UNIQUE(event_id, user_id),
  CONSTRAINT valid_status CHECK (status IN ('DRAFT', 'SENT', 'VIEWED', 'RESPONDED', 'BOUNCED', 'EXPIRED', 'CANCELLED')),
  CONSTRAINT valid_delivery_method CHECK (delivery_method IN ('EMAIL', 'SMS', 'BOTH')),
  CONSTRAINT valid_invitation_type CHECK (invitation_type IN ('FAMILY', 'GUEST', 'PLUS_ONE')),
  CONSTRAINT valid_max_guests CHECK (max_guests IS NULL OR max_guests >= 0),
  CONSTRAINT valid_reminder_count CHECK (reminder_count >= 0)
);

CREATE UNIQUE INDEX idx_invitations_token ON invitations(invitation_token);
CREATE INDEX idx_invitations_event ON invitations(event_id);
CREATE INDEX idx_invitations_user ON invitations(user_id);
CREATE INDEX idx_invitations_status ON invitations(status);
CREATE INDEX idx_invitations_sent_at ON invitations(sent_at);
CREATE INDEX idx_invitations_pending ON invitations(event_id, status) WHERE status IN ('SENT', 'VIEWED');

-- Reminder audit trail
CREATE TABLE invitation_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  reminder_type VARCHAR(20) NOT NULL, -- AUTOMATIC, MANUAL
  sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  sent_by UUID REFERENCES users(id), -- null for automatic
  delivery_method VARCHAR(10) NOT NULL,
  delivery_status JSONB NOT NULL DEFAULT '{}'
);

CREATE INDEX idx_invitation_reminders ON invitation_reminders(invitation_id);
```

### Token Generation
```javascript
// Secure token generation
function generateInvitationToken() {
  const crypto = require('crypto');
  return crypto.randomBytes(32).toString('hex'); // 64-char hex string
}
```

### Automatic Reminder Processing
- Background job runs every hour
- Query invitations with status SENT or VIEWED
- Check event reminder schedule
- Calculate days until deadline
- Send reminder if threshold reached and not recently reminded
- Update reminderCount and lastReminderAt
- Create audit record in invitation_reminders

### Deadline Processing
- Background job runs at midnight
- Query events with rsvpDeadline <= TODAY
- Find invitations with status SENT or VIEWED
- Update status to EXPIRED
- Create corresponding NO_RESPONSE RSVP records
- Send informational notification (not accusatory)
- Trigger domain event: InvitationExpired

### Delivery Status Tracking
- Integrate with email service webhooks (OVH / MailKit)
- Track: sent, delivered, opened, bounced, clicked
- Update deliveryStatus JSON field
- Set viewedAt when invitation link clicked
- Handle bounces: update status to BOUNCED, notify organizer

### Performance Considerations
- Index invitation_token for fast lookup
- Index (event_id, status) for pending invitation queries
- Cache invitation URLs with short TTL
- Batch reminder sending (max 100 per minute)
- Use message queue for email/SMS delivery

## Related Entities
- [Event](./event.md) - Event being invited to
- [User](./user.md) - Recipient and sender of invitation
- [RSVP](./rsvp.md) - Response to invitation

## Related Value Objects
- [InvitationId](../value-objects/invitation-id.md) - `id`
- [EventId](../value-objects/event-id.md) - `eventId`
- [UserId](../value-objects/user-id.md) - `userId`, `invitedBy`
- [InvitationReminderId](../value-objects/invitation-reminder-id.md) - InvitationReminder sub-entity primary key
