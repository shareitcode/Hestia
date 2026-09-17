# Expense Entity

## Overview
The Expense entity represents a cost incurred for an event, such as catering, accommodation, activities, or supplies. It tracks who paid, manages cost splitting across attendees, handles multiple payment methods, and facilitates settlement between family members.

## Attributes

| Name | Type | Required | Default | Constraints | Description |
|------|------|----------|---------|-------------|-------------|
| id | [ExpenseId](../value-objects/expense-id.md) | Yes | Auto-generated | Unique identifier | Primary key |
| eventId | [EventId](../value-objects/event-id.md) | Yes | - | Valid Event ID | Associated event |
| category | Enum | Yes | OTHER | See options | Expense category |
| description | String | Yes | - | 3-500 chars | What was purchased |
| amount | [Money](../value-objects/money.md) | Yes | - | amount > 0 | Total expense amount and currency |
| paidBy | [UserId](../value-objects/user-id.md) | Yes | - | Valid User ID | User who paid |
| paidAt | Date | Yes | - | Valid date | Payment date |
| paymentMethod | Enum | Yes | - | See options | How it was paid |
| receiptUrl | String | No | null | Valid URL | Receipt/invoice image |
| splitMethod | Enum | Yes | EQUAL | See options | How to split cost |
| splitConfiguration | JSON | No | {} | Valid schema | Custom split rules |
| isRefundable | Boolean | Yes | false | - | Can be refunded |
| refundedAt | DateTime | No | null | - | Refund timestamp |
| refundReason | String | No | null | Max 500 chars | Why refunded |
| status | Enum | Yes | PENDING | See States | Settlement status |
| relatedMealId | [MealId](../value-objects/meal-id.md) | No | null | Valid Meal ID | Link to meal (catering) |
| relatedAccommodationId | [AccommodationId](../value-objects/accommodation-id.md) | No | null | Valid Accommodation ID | Link to lodging |
| notes | String | No | null | Max 1000 chars | Additional context |
| approvedBy | [UserId](../value-objects/user-id.md) | No | null | Valid User ID | Organizer approval |
| approvedAt | DateTime | No | null | - | Approval timestamp |
| createdAt | DateTime | Yes | Current time | - | Creation timestamp |
| updatedAt | DateTime | Yes | Current time | - | Last modification timestamp |

### Category Options
- CATERING: Food and beverages
- ACCOMMODATION: Lodging costs (if paid)
- ACTIVITIES: Entertainment, excursions
- TRANSPORTATION: Group travel, gas, tolls
- SUPPLIES: Decorations, utensils, cleaning
- UTILITIES: Electricity, water, heating (if applicable)
- OTHER: Miscellaneous expenses

### Payment Method Options
- CASH: Cash payment
- CREDIT_CARD: Credit/debit card
- BANK_TRANSFER: Bank wire transfer
- MOBILE_PAYMENT: PayPal, Venmo, etc.
- CHECK: Paper check

### Split Method Options
- EQUAL: Split equally among all attendees
- BY_FAMILY: Split by family units (not individuals)
- CUSTOM: Custom percentages or amounts
- BY_ATTENDANCE: Split only among those who attended/used
- WEIGHTED: Children pay less (e.g., 50% of adult share)

### Split Configuration Schema
```json
{
  "method": "WEIGHTED",
  "rules": {
    "adultShare": 1.0,
    "childShare": 0.5,
    "infantShare": 0.0
  }
}
```
OR
```json
{
  "method": "CUSTOM",
  "shares": {
    "user-uuid-1": 100.00,
    "user-uuid-2": 75.00,
    "user-uuid-3": 50.00
  }
}
```

## States/Lifecycle

```
PENDING → APPROVED → SPLITTING → SETTLED
    ↓                      ↓
REJECTED              PARTIALLY_SETTLED
    ↓
REFUNDED
```

### State Definitions
- **PENDING**: Expense submitted, awaiting approval
- **APPROVED**: Organizer approved, ready to split
- **REJECTED**: Expense rejected, not included in settlement
- **SPLITTING**: Shares calculated, awaiting payments
- **PARTIALLY_SETTLED**: Some but not all have paid their share
- **SETTLED**: All shares paid, expense fully settled
- **REFUNDED**: Expense was refunded to payer

### State Transitions
- PENDING → APPROVED: Organizer approves expense
- PENDING → REJECTED: Organizer rejects expense
- APPROVED → SPLITTING: Split shares calculated
- SPLITTING → PARTIALLY_SETTLED: Some payments received
- PARTIALLY_SETTLED → SETTLED: All payments received
- APPROVED/SPLITTING/PARTIALLY_SETTLED → REFUNDED: Refund issued
- REJECTED → PENDING: Resubmit after corrections

## Business Rules

### BR-X-001: Expense Approval
- Expenses > threshold (e.g., €100) require organizer approval
- Payer can be any attendee (ACCEPTED or LATE_RESPONSE RSVP)
- Approval needed before splitting and settlement
- Auto-approve for expenses < threshold

### BR-X-002: Split Calculation
- EQUAL: `amount / totalAttendees`
- BY_FAMILY: Group by family unit, divide by unit count
- WEIGHTED: Adults 100%, children 50%, infants 0%
- CUSTOM: Manually specified per person
- BY_ATTENDANCE: Only split among relevant attendees

### BR-X-003: Share Tracking
- Create ExpenseShare record for each person owing money
- Track: userId, amountDue, amountPaid, paidAt, status
- Payer's share is automatically marked as paid
- Allow partial payments

### BR-X-004: Buffer Handling
- NO_RESPONSE attendees excluded from splits by default
- Option to include buffer in split (organizer choice)
- If buffer attendee shows up, recalculate splits
- Notify all participants of recalculation

### BR-X-005: Payment Tracking
- Multiple payment methods supported
- Track payment date and reference
- Support partial payments (pay over time)
- Send payment reminders to non-payers

### BR-X-006: Settlement Logic
- Calculate who owes whom
- Minimize number of transactions
- Suggest optimal settlement path
- Example: If A paid €100, B paid €50, both owe C €75 each
  - A owes C: €75 - €100 = -€25 (C owes A €25)
  - B owes C: €75 - €50 = €25
  - Simplify: B pays A €25, balanced

### BR-X-007: Refund Handling
- If expense refunded, update all shares to €0
- Notify all participants
- Reverse any payments made
- Track refund reason for transparency

### BR-X-008: Currency Handling
- Support multiple currencies (for international events)
- Convert to event base currency for calculations
- Display in both original and base currency
- Exchange rate locked at expense creation

## Relationships

### Many-to-One
- **Expense → Event**: Many expenses for one event
- **Expense → User** (paidBy): Many expenses paid by one user
- **Expense → User** (approvedBy): Many expenses approved by one organizer
- **Expense → Meal**: Catering expenses link to specific meals
- **Expense → Accommodation**: Lodging costs link to houses

### One-to-Many
- **Expense → ExpenseShares**: One expense split into many shares

### Many-to-Many
- **Expense ↔ Users** (debtors): Through ExpenseShare relationship

## Calculated Fields

### totalOwed
- Sum of all expense shares (should equal amount)
- Calculation: `SUM(expenseShares.amountDue)`
- Validation check: should = expense.amount.amount

### totalPaid
- Sum of all payments received
- Calculation: `SUM(expenseShares.amountPaid)`
- Used to determine settlement status

### remainingBalance
- Outstanding amount not yet paid
- Calculation: `amount.amount - totalPaid`
- Zero when fully settled

### payerNetAmount
- How much payer is owed after their share
- Calculation: `amount.amount - payerShare`
- Example: Paid €100, share is €20, net = €80 owed to payer

### settlementStatus
- Percentage of expense settled
- Calculation: `(totalPaid / amount.amount) * 100`
- 100% = SETTLED, < 100% = PARTIALLY_SETTLED

### shareCount
- Number of people sharing expense
- Calculation: `COUNT(expenseShares)`
- Excludes payer if they have zero share

### perPersonCost
- Average cost per attendee (equal split)
- Calculation: `amount.amount / attendeeCount`
- Reference point even for custom splits

## Validation Rules

### VR-X-001: Amount Validation
- `amount` is a [Money](../value-objects/money.md) value object; validated per its own rules (amount > 0, max 999,999.99 sanity check, 2 decimal places, valid ISO 4217 currency)

### VR-X-002: Description Validation
- Required field
- Length: 3-500 characters
- Should be clear and specific
- Examples: "Catering for Saturday Dinner", "Gas for grocery run"

### VR-X-003: Payer Validation
- Must be valid user with RSVP
- Typically ACCEPTED or LATE_RESPONSE
- Can be organizer or any attendee
- Cannot be DECLINED or NO_RESPONSE

### VR-X-004: Receipt URL Validation
- Optional but recommended for amounts > €50
- If provided: valid HTTP(S) URL
- Image formats: jpg, png, pdf
- Max file size: 5MB

### VR-X-005: Split Method Validation
- Required field
- If CUSTOM: splitConfiguration must be provided
- If BY_FAMILY: family grouping must be defined
- If BY_ATTENDANCE: relatedMealId or relatedAccommodationId should be set

### VR-X-006: Date Validation
- paidAt must be valid date
- Should be within event date range (or shortly before/after)
- Cannot be future date

### VR-X-007: Currency Validation
- Enforced by [Money](../value-objects/money.md): must be valid ISO 4217 code (EUR, USD, GBP, CHF, etc.)
- Default to event currency (`event.budget.currency`) when not otherwise specified

## Domain Events

### ExpenseCreated
```json
{
  "eventType": "ExpenseCreated",
  "aggregateId": "uuid",
  "timestamp": "2024-06-30T15:00:00Z",
  "data": {
    "expenseId": "uuid",
    "eventId": "uuid",
    "category": "CATERING",
    "description": "Catering for Saturday Dinner",
    "amount": {
      "amount": 450.00,
      "currency": "EUR"
    },
    "paidBy": "user-uuid",
    "splitMethod": "WEIGHTED"
  }
}
```

### ExpenseApproved
```json
{
  "eventType": "ExpenseApproved",
  "aggregateId": "uuid",
  "timestamp": "2024-07-01T09:00:00Z",
  "data": {
    "expenseId": "uuid",
    "approvedBy": "organizer-uuid",
    "amount": {
      "amount": 450.00,
      "currency": "EUR"
    },
    "shareCount": 28,
    "perPersonCost": 16.07
  }
}
```

### ExpenseSplit
```json
{
  "eventType": "ExpenseSplit",
  "aggregateId": "uuid",
  "timestamp": "2024-07-01T09:05:00Z",
  "data": {
    "expenseId": "uuid",
    "splitMethod": "WEIGHTED",
    "shares": [
      { "userId": "uuid-1", "amountDue": 18.00, "type": "adult" },
      { "userId": "uuid-2", "amountDue": 18.00, "type": "adult" },
      { "userId": "uuid-3", "amountDue": 9.00, "type": "child" }
    ],
    "totalShares": 28,
    "totalAmount": {
      "amount": 450.00,
      "currency": "EUR"
    }
  }
}
```

### SharePaid
```json
{
  "eventType": "SharePaid",
  "aggregateId": "uuid",
  "timestamp": "2024-07-05T14:30:00Z",
  "data": {
    "expenseShareId": "uuid",
    "expenseId": "uuid",
    "userId": "uuid",
    "amountPaid": 18.00,
    "paymentReference": {
      "method": "BANK_TRANSFER",
      "referenceNumber": "TXN123456",
      "timestamp": "2024-07-05T14:30:00Z"
    },
    "remainingBalance": 234.00
  }
}
```

### ExpenseSettled
```json
{
  "eventType": "ExpenseSettled",
  "aggregateId": "uuid",
  "timestamp": "2024-07-15T10:00:00Z",
  "data": {
    "expenseId": "uuid",
    "totalAmount": {
      "amount": 450.00,
      "currency": "EUR"
    },
    "totalPaid": 450.00,
    "settlementDuration": 14,
    "participantCount": 28,
    "averagePaymentTime": 7.5
  }
}
```

### ExpenseRefunded
```json
{
  "eventType": "ExpenseRefunded",
  "aggregateId": "uuid",
  "timestamp": "2024-07-20T11:00:00Z",
  "data": {
    "expenseId": "uuid",
    "originalAmount": {
      "amount": 450.00,
      "currency": "EUR"
    },
    "refundedTo": "user-uuid",
    "reason": "Caterer cancelled, full refund received",
    "sharesReversed": 28
  }
}
```

## JSON Examples

### Pending Expense (Awaiting Approval)
```json
{
  "id": "exp-12345678-1234-5678-1234-567812345678",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "category": "CATERING",
  "description": "Catering order for Saturday Dinner from Le Gourmet",
  "amount": {
    "amount": 450.00,
    "currency": "EUR"
  },
  "paidBy": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "paidAt": "2024-06-30",
  "paymentMethod": "CREDIT_CARD",
  "receiptUrl": "https://example.com/receipts/catering-receipt-20240630.pdf",
  "splitMethod": "WEIGHTED",
  "splitConfiguration": {
    "method": "WEIGHTED",
    "rules": {
      "adultShare": 1.0,
      "childShare": 0.5,
      "infantShare": 0.0
    }
  },
  "isRefundable": false,
  "refundedAt": null,
  "refundReason": null,
  "status": "PENDING",
  "relatedMealId": "meal-23456789-2345-6789-2345-678923456789",
  "relatedAccommodationId": null,
  "notes": "Includes wine pairing for adults",
  "approvedBy": null,
  "approvedAt": null,
  "createdAt": "2024-06-30T15:00:00Z",
  "updatedAt": "2024-06-30T15:00:00Z"
}
```

### Approved & Split Expense
```json
{
  "id": "exp-23456789-2345-6789-2345-678923456789",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "category": "ACTIVITIES",
  "description": "Boat rental for lake tour",
  "amount": {
    "amount": 200.00,
    "currency": "EUR"
  },
  "paidBy": "b2c3d4e5-f6a7-8901-bcde-f2345678901a",
  "paidAt": "2024-07-13",
  "paymentMethod": "CASH",
  "receiptUrl": "https://example.com/receipts/boat-rental.jpg",
  "splitMethod": "EQUAL",
  "splitConfiguration": {},
  "isRefundable": false,
  "refundedAt": null,
  "refundReason": null,
  "status": "SPLITTING",
  "relatedMealId": null,
  "relatedAccommodationId": null,
  "notes": "2-hour lake tour, everyone attended",
  "approvedBy": "organizer-uuid-1234-5678-9012-345678901234",
  "approvedAt": "2024-07-13T14:00:00Z",
  "createdAt": "2024-07-13T13:00:00Z",
  "updatedAt": "2024-07-13T14:05:00Z"
}
```

### Partially Settled Expense
```json
{
  "id": "exp-34567890-3456-7890-3456-789034567890",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "category": "SUPPLIES",
  "description": "Groceries for breakfast ingredients",
  "amount": {
    "amount": 85.50,
    "currency": "EUR"
  },
  "paidBy": "c3d4e5f6-a7b8-9012-cdef-34567890123b",
  "paidAt": "2024-07-12",
  "paymentMethod": "CREDIT_CARD",
  "receiptUrl": "https://example.com/receipts/groceries-20240712.jpg",
  "splitMethod": "BY_ATTENDANCE",
  "splitConfiguration": {
    "method": "BY_ATTENDANCE",
    "relatedMeal": "meal-12345678-1234-5678-1234-567812345678"
  },
  "isRefundable": false,
  "refundedAt": null,
  "refundReason": null,
  "status": "PARTIALLY_SETTLED",
  "relatedMealId": "meal-12345678-1234-5678-1234-567812345678",
  "relatedAccommodationId": null,
  "notes": "Purchased at local market",
  "approvedBy": "organizer-uuid-1234-5678-9012-345678901234",
  "approvedAt": "2024-07-12T18:00:00Z",
  "createdAt": "2024-07-12T17:30:00Z",
  "updatedAt": "2024-07-15T10:00:00Z"
}
```

### Settled Expense
```json
{
  "id": "exp-45678901-4567-8901-4567-890145678901",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "category": "TRANSPORTATION",
  "description": "Gas for grocery runs and errands",
  "amount": {
    "amount": 60.00,
    "currency": "EUR"
  },
  "paidBy": "d4e5f6a7-b8c9-0123-def4-567890abcdef",
  "paidAt": "2024-07-14",
  "paymentMethod": "CASH",
  "receiptUrl": null,
  "splitMethod": "EQUAL",
  "splitConfiguration": {},
  "isRefundable": false,
  "refundedAt": null,
  "refundReason": null,
  "status": "SETTLED",
  "relatedMealId": null,
  "relatedAccommodationId": null,
  "notes": "Multiple trips for supplies",
  "approvedBy": "organizer-uuid-1234-5678-9012-345678901234",
  "approvedAt": "2024-07-14T20:00:00Z",
  "createdAt": "2024-07-14T19:30:00Z",
  "updatedAt": "2024-07-18T15:00:00Z"
}
```

### Custom Split Expense
```json
{
  "id": "exp-56789012-5678-9012-5678-901256789012",
  "eventId": "e4b3c2d1-5a6f-4e8d-9c7b-1a2b3c4d5e6f",
  "category": "ACCOMMODATION",
  "description": "Cleaning service for rental house",
  "amount": {
    "amount": 150.00,
    "currency": "EUR"
  },
  "paidBy": "e5f6a7b8-c9d0-1234-ef56-7890abcdef12",
  "paidAt": "2024-07-15",
  "paymentMethod": "BANK_TRANSFER",
  "receiptUrl": "https://example.com/receipts/cleaning-service.pdf",
  "splitMethod": "CUSTOM",
  "splitConfiguration": {
    "method": "CUSTOM",
    "note": "Split only among those who stayed in rental house",
    "shares": {
      "user-uuid-1": 30.00,
      "user-uuid-2": 30.00,
      "user-uuid-3": 30.00,
      "user-uuid-4": 30.00,
      "user-uuid-5": 30.00
    }
  },
  "isRefundable": false,
  "refundedAt": null,
  "refundReason": null,
  "status": "SPLITTING",
  "relatedMealId": null,
  "relatedAccommodationId": "acc-12345678-1234-5678-1234-567812345678",
  "notes": "Only 5 families used the rental house",
  "approvedBy": "organizer-uuid-1234-5678-9012-345678901234",
  "approvedAt": "2024-07-15T10:00:00Z",
  "createdAt": "2024-07-15T09:30:00Z",
  "updatedAt": "2024-07-15T10:05:00Z"
}
```

## Implementation Notes

### Database Schema
> `amount` is a [Money](../value-objects/money.md) value object at the domain layer; persisted as the `amount`/`currency` column pair below (unchanged from prior schema — already normalized).
> **VO mapping note**: `id`/`*_id` UUID columns map 1:1 to the Identity Value Objects in [Related Value Objects](#related-value-objects) (e.g. `id` → `ExpenseId`, `event_id` → `EventId`, `paid_by`/`approved_by` → `UserId`). This is a domain-layer typing concern only — the SQL column type stays `UUID`.
```sql
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  category VARCHAR(30) NOT NULL,
  description VARCHAR(500) NOT NULL,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'EUR',
  paid_by UUID NOT NULL REFERENCES users(id),
  paid_at DATE NOT NULL,
  payment_method VARCHAR(30) NOT NULL,
  receipt_url VARCHAR(1000),
  split_method VARCHAR(30) NOT NULL DEFAULT 'EQUAL',
  split_configuration JSONB NOT NULL DEFAULT '{}',
  is_refundable BOOLEAN NOT NULL DEFAULT FALSE,
  refunded_at TIMESTAMP,
  refund_reason VARCHAR(500),
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  related_meal_id UUID REFERENCES meals(id),
  related_accommodation_id UUID REFERENCES accommodations(id),
  notes TEXT,
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_category CHECK (category IN (
    'CATERING', 'ACCOMMODATION', 'ACTIVITIES', 'TRANSPORTATION', 'SUPPLIES', 'UTILITIES', 'OTHER'
  )),
  CONSTRAINT valid_payment_method CHECK (payment_method IN (
    'CASH', 'CREDIT_CARD', 'BANK_TRANSFER', 'MOBILE_PAYMENT', 'CHECK'
  )),
  CONSTRAINT valid_split_method CHECK (split_method IN (
    'EQUAL', 'BY_FAMILY', 'CUSTOM', 'BY_ATTENDANCE', 'WEIGHTED'
  )),
  CONSTRAINT valid_status CHECK (status IN (
    'PENDING', 'APPROVED', 'REJECTED', 'SPLITTING', 'PARTIALLY_SETTLED', 'SETTLED', 'REFUNDED'
  )),
  CONSTRAINT valid_currency CHECK (currency ~ '^[A-Z]{3}$')
);

-- Individual expense shares (who owes what)
CREATE TABLE expense_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id UUID NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  amount_due DECIMAL(10,2) NOT NULL CHECK (amount_due >= 0),
  amount_paid DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (amount_paid >= 0),
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  payment_method VARCHAR(30),
  payment_reference VARCHAR(200),
  paid_at TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_share_status CHECK (status IN ('PENDING', 'PAID', 'WAIVED')),
  CONSTRAINT payment_not_exceeds_due CHECK (amount_paid <= amount_due),
  UNIQUE (expense_id, user_id)
);

CREATE INDEX idx_expenses_event ON expenses(event_id);
CREATE INDEX idx_expenses_paid_by ON expenses(paid_by);
CREATE INDEX idx_expenses_status ON expenses(status);
CREATE INDEX idx_expenses_category ON expenses(event_id, category);
CREATE INDEX idx_expense_shares_expense ON expense_shares(expense_id);
CREATE INDEX idx_expense_shares_user ON expense_shares(user_id);
CREATE INDEX idx_expense_shares_pending ON expense_shares(expense_id, status) WHERE status = 'PENDING';
```

### Split Calculation Logic
```javascript
function calculateExpenseShares(expense, attendees) {
  const shares = [];
  
  switch (expense.splitMethod) {
    case 'EQUAL':
      const perPerson = expense.amount.amount / attendees.length;
      attendees.forEach(user => {
        shares.push({ userId: user.id, amountDue: perPerson });
      });
      break;
      
    case 'WEIGHTED':
      const { adultShare, childShare } = expense.splitConfiguration.rules;
      const totalUnits = attendees.reduce((sum, user) => {
        return sum + (user.isAdult ? adultShare : childShare);
      }, 0);
      const unitCost = expense.amount.amount / totalUnits;
      attendees.forEach(user => {
        const units = user.isAdult ? adultShare : childShare;
        shares.push({ userId: user.id, amountDue: unitCost * units });
      });
      break;
      
    case 'CUSTOM':
      const customShares = expense.splitConfiguration.shares;
      Object.entries(customShares).forEach(([userId, amount]) => {
        shares.push({ userId, amountDue: amount });
      });
      break;
      
    // ... other methods
  }
  
  // Payer gets their share marked as paid automatically
  const payerShare = shares.find(s => s.userId === expense.paidBy);
  if (payerShare) {
    payerShare.amountPaid = payerShare.amountDue;
    payerShare.status = 'PAID';
    payerShare.paidAt = expense.paidAt;
  }
  
  return shares;
}
```

### Settlement Optimizer
```javascript
function optimizeSettlement(expenses, users) {
  // Calculate net balance for each user (what they paid - what they owe)
  const balances = {};
  users.forEach(user => balances[user.id] = 0);
  
  expenses.forEach(expense => {
    // Add what user paid
    balances[expense.paidBy] += expense.amount.amount;
    
    // Subtract what user owes
    expense.shares.forEach(share => {
      balances[share.userId] -= share.amountDue;
    });
  });
  
  // Separate creditors (positive balance) and debtors (negative balance)
  const creditors = Object.entries(balances).filter(([_, bal]) => bal > 0);
  const debtors = Object.entries(balances).filter(([_, bal]) => bal < 0);
  
  // Generate optimal transactions
  const transactions = [];
  // ... implement greedy algorithm to minimize transactions
  
  return transactions;
}
```

### Auto-Approval Logic
```javascript
function shouldAutoApprove(expense, event) {
  const APPROVAL_THRESHOLD = 100.00;
  
  if (expense.amount.amount <= APPROVAL_THRESHOLD) {
    return true;
  }
  
  if (expense.paidBy === event.organizerId) {
    return true;
  }
  
  return false;
}
```

### Payment Reminder System
- Background job runs daily
- Find expenses with status SPLITTING or PARTIALLY_SETTLED
- Query expense_shares with status PENDING
- Calculate days since expense created
- Send reminder emails at: 7 days, 14 days, 21 days
- Include payment amount, methods, and payer contact info

### Settlement Report Generation
```javascript
function generateSettlementReport(eventId) {
  return {
    totalExpenses: sumOfAllExpenses,
    totalSettled: sumOfSettledExpenses,
    settledPercentage: (totalSettled / totalExpenses) * 100,
    expensesByCategory: groupByCategory,
    costPerPerson: totalExpenses / attendeeCount,
    topExpenses: topFiveExpenses,
    pendingPayments: listOfPendingShares,
    settlementSuggestions: optimizedTransactions
  };
}
```

### Performance Considerations
- Denormalize settlement status on expense record
- Cache user balances (recalculate on payment)
- Index (event_id, status) for dashboard queries
- Use database views for complex settlement calculations
- Batch payment reminder emails

## Related Entities
- [Event](./event.md) - Event these expenses belong to
- [User](./user.md) - Users paying and sharing expenses
- [Meal](./meal.md) - Catering costs linked to meals
- [Accommodation](./accommodation.md) - Lodging costs

## Related Value Objects
- [Money](../value-objects/money.md) - `amount`
- [PaymentReference](../value-objects/payment-reference.md) - Used in the `SharePaid` domain event payload
- [ExpenseId](../value-objects/expense-id.md) - `id`
- [EventId](../value-objects/event-id.md) - `eventId`
- [UserId](../value-objects/user-id.md) - `paidBy`, `approvedBy`
- [MealId](../value-objects/meal-id.md) - `relatedMealId`
- [AccommodationId](../value-objects/accommodation-id.md) - `relatedAccommodationId`
- [ExpenseSplitId](../value-objects/expense-split-id.md) - ExpenseSplit sub-entity primary key
