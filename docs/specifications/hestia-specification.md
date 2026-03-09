# Hestia - Cousinade Management Application
## Specification Document

## 1. Project Overview

### 1.1 Purpose
**Hestia** is a family reunion management application designed to help organize "cousinade" events - family gatherings with 30+ members including parents, siblings, aunts, uncles, cousins, and their guests. Named after the Greek goddess of hearth, home, and family, Hestia addresses the challenge of coordinating geographically dispersed family members for multi-day weekend events.

### 1.2 Target Users
- **Primary Users**: All invited family members and their guests
- **Organizers**: One or more family members coordinating the event
- **Expected Scale**: 30+ attendees per event

### 1.3 Platform Requirements
- **Web Application**: Responsive browser-based interface
- **Mobile Application**: Native or hybrid iOS/Android apps
- Cross-platform synchronization

---

## 2. Core Features

### 2.1 User Management
- **User Registration & Authentication**
  - Email/phone-based registration
  - Social login options (optional)
  - Profile management (name, contact info, dietary restrictions, etc.)
  - Family tree/relationship visualization (optional)

- **Guest Management**
  - Allow users to add guests (partners, children, friends)
  - Track guest details and attendance

### 2.2 Event Management
- **Event Creation**
  - Create cousinade events with details:
    - Event name and description
    - Date range (multi-day weekend events)
    - Location and venue information
    - Event image/banner
  
- **Event Timeline**
  - Multiple events per year
  - Historical event archive
  - Upcoming event notifications

### 2.3 RSVP & Attendance Management (PRIMARY FEATURE)
- **Invitation System**
  - Send invitations to family members via email/SMS
  - Unique invitation links
  - Customizable invitation message
  - Set RSVP deadline date

- **RSVP Tracking**
  - Response statuses:
    - **Pending**: Invited but hasn't responded yet (before deadline)
    - **Accepted**: Confirmed attendance
    - **Declined**: Confirmed not attending
    - **No Response**: Past deadline without response (distinct from declined)
    - **Late Response**: Responded after deadline
  - Number of attendees (user + guests)
  - Arrival and departure dates/times (by day and meal time)
  - Special requirements (dietary restrictions, accessibility needs)
  - Comments/notes section

- **Automated Reminder System**
  - **Configurable Reminder Schedule**:
    - Set when automatic reminders are sent (e.g., 2 weeks before deadline, 1 week before, 3 days before)
    - Customize number and timing of automatic reminders
  - **Automatic Reminders**:
    - System sends email/SMS reminders to non-responsive guests at scheduled intervals
    - Reminders include deadline date and direct link to RSVP
    - Stop sending reminders once guest responds
  - **Manual Reminders**:
    - Organizer can send targeted reminders to specific guests anytime
    - Bulk reminder option for all pending responses
    - Personalized message option
  - **Reminder History**:
    - Track when reminders were sent to each guest
    - See how many reminders each guest has received

- **RSVP Deadline Management**
  - **Set Deadline**:
    - Define RSVP deadline date and time
    - Display countdown to deadline for guests
    - Deadline visible on invitation and RSVP page
  - **Deadline Notifications**:
    - Alert organizer X days before deadline with pending count
    - Daily notifications as deadline approaches
    - Summary report when deadline passes
  - **Post-Deadline Handling**:
    - Automatically change status from "Pending" to "No Response" after deadline
    - Send notification to non-responsive guests (informational, not accusatory)
    - Keep them visible in separate "No Response" category
    - Do NOT assume they're not coming (they might show up!)
    - Allow them to respond anytime → changes to "Late Response" status
    - No penalty or restriction for late responses
  - **Planning with "No Response" Guests**:
    - **Include in planning as buffer**: Assume they might attend
    - **Dual calculation views**:
      - *Scenario 1*: Confirmed only (Accepted + Late Response)
      - *Scenario 2*: With buffer (Confirmed + No Response)
    - Show both scenarios in all planning dashboards:
      - Accommodation: "28 beds needed (24 confirmed + 4 no response)"
      - Food: "30 meals needed (26 confirmed + 4 buffer)"
      - Cost: "€450 confirmed / €530 with buffer"
    - Visual distinction (e.g., confirmed in green, buffer in yellow)
  - **Organizer Dashboard Alerts**:
    - Real-time count of pending responses
    - List of guests who haven't responded
    - Days remaining until deadline
    - Alert when response rate is low
    - Post-deadline: Clear "No Response" list with contact info for follow-up

- **Attendance Dashboard**
  - Real-time attendance count with dual scenarios:
    - Confirmed count (Accepted + Late Response)
    - With buffer count (Confirmed + No Response)
  - List of attendees by status (Accepted/Declined/Pending/No Response/Late Response)
  - Filter and sort by response status
  - Visual statistics (charts, graphs) showing:
    - Response rate percentage
    - Status breakdown (pie chart)
    - Confirmed vs. buffer numbers
  - Color-coded indicators:
    - Green: Confirmed attendance
    - Yellow: No Response (buffer)
    - Red: Declined
    - Gray: Pending (before deadline)
  - Export attendance list (with options: confirmed only, or with buffer)
  - **Meal Planning View**: See attendance by specific times/meals with confirmed/buffer scenarios
  - **Non-Responsive Report**: Dedicated view for tracking who needs follow-up with contact details

- **Late Changes**
  - Allow users to update their RSVP anytime
  - Track RSVP history and changes
  - Notify organizers of changes
  - Special handling for changes after deadline (requires organizer notification)

### 2.4 Food & Meal Management (NEW PRIMARY FEATURE)

#### 2.4.1 Meal Planning
- **Meal Schedule Setup**
  - Define meals for the event (e.g., Friday Dinner, Saturday Breakfast, Saturday Lunch, Saturday Dinner, Sunday Brunch)
  - Link meals to attendance tracking (know who will be present for each meal)
  - Set meal times

#### 2.4.2 Catering Menu Management
- **Menu Creation by Organizer**
  - Add catering items organized by category (Starters, Main Courses, Sides, Desserts, Drinks)
  - Include for each item:
    - Name and description
    - Price per unit/portion
    - Photo (optional)
    - Allergen information
    - Serving size information
  - Associate items with specific meals

- **Guest Voting System**
  - Guests can select one or more items they like in each category
  - Option to select "None of these" if guest doesn't like any option
  - Add suggestion/comment field when selecting "None"
  - View voting results in real-time
  - Popular items highlighted based on votes

#### 2.4.3 Guest Contributions Tracking
- **What Guests Bring**
  - Allow guests to declare what they're bringing from home
  - Specify item type and quantity (e.g., "2 apple pies", "3 bottles of wine")
  - Categorize contributions (Appetizers, Desserts, Drinks, etc.)
  - Link contributions to specific meals
  - Option to mark items as "confirmed" or "tentative"

- **Contribution Dashboard**
  - Visual overview of all guest contributions by category
  - See who's bringing what
  - Identify duplicate items (e.g., 3 people bringing pies)
  - Coordinate to avoid over-supply

#### 2.4.4 Automated Quantity Calculation
- **Smart Quantity Calculator**
  - Calculate food/drink needs based on:
    - Number of adults vs. children per meal
    - Meal type (breakfast, lunch, dinner)
    - Duration of event
    - **Dual scenarios**: 
      - Confirmed attendees only
      - With "No Response" buffer
  - **Configurable Standard Portions**:
    - Default serving sizes per person (e.g., 200g protein, 150g sides per adult)
    - Drinks: X soft drinks per child, Y alcoholic drinks per adult
    - Adjustable by organizer for specific needs
    - Different ratios for breakfast/lunch/dinner

- **Smart Recommendations**
  - Calculate total quantity needed from catering (with buffer scenarios)
  - Subtract guest contributions from catering order
  - Alert when categories are over/under supplied
  - Suggest quantities to order from caterer with both scenarios:
    - "Order 25-30 meals (25 confirmed + 5 buffer)"
  - Factor in voting results (order more of popular items)

- **Shopping List Generator**
  - Auto-generate shopping list for catering order
  - Include quantities with range (confirmed minimum / with buffer maximum)
  - Show total cost for both scenarios
  - Export list for caterer

#### 2.4.5 Food Coordination Dashboard
- **Overview by Meal**
  - See each meal with dual scenario views:
    - Expected attendance count (confirmed / with buffer)
    - Catering items ordered
    - Guest contributions
    - Total quantities per category
    - Coverage status (sufficient, shortage, excess)
  
- **Category Analysis**
  - View by food category (Starters, Mains, Desserts, Drinks)
  - See supply vs. demand with buffer calculations
  - Visual indicators (green = covered, yellow = low, red = shortage)

- **Cost Transparency**
  - Total catering cost with dual scenarios:
    - "€450 (confirmed) / €530 (with buffer)"
  - Cost per person calculation (both scenarios)
  - Compare with guest contributions value (optional)
  - Link to expense sharing system

#### 2.4.6 Dietary Management
- **Dietary Restrictions Integration**
  - Track dietary needs from RSVP (vegetarian, vegan, allergies, etc.)
  - Flag menu items suitable for specific diets
  - Alert organizer if dietary needs aren't covered
  - Count of people with specific requirements per meal

### 2.5 Accommodation Management (PRIMARY FEATURE)
- **Housing Setup**
  - Define available houses (e.g., Father's house, Brother's house, Uncle's house)
  - Add rooms within each house
  - Configure sleeping spots per room with details:
    - Type (single bed, double bed, sofa bed, pull-out couch, air mattress, etc.)
    - Capacity (1 person, 2 people, etc.)
    - Photos/descriptions of the room
    - Amenities (private bathroom, shared bathroom, etc.)
  - Set total capacity per house and per room

- **Bed Assignment Modes**
  - **Organizer Assignment**: Organizer can manually assign guests to specific beds
  - **Self-Selection**: Guests can browse and book available beds (first-come, first-served)
  - **Hybrid Mode**: Certain beds can be reserved/assigned by organizer, others open for booking
  - Priority booking options (e.g., elderly family members get priority)

- **Accommodation Booking**
  - Visual map/list of available houses
  - Browse available beds by house
  - Filter by bed type, capacity, dates
  - Reserve/book sleeping spot
  - Specify nights staying (e.g., Friday night, Saturday night)
  - See who else is staying in the same house

- **Accommodation Dashboard**
  - Visual overview of all houses and occupancy
  - Real-time availability status with dual views:
    - Confirmed bookings only
    - With "No Response" buffer
  - Color-coded capacity indicators (full, almost full, available)
  - List of unassigned guests (including "No Response" status)
  - Night-by-night occupancy view (confirmed + buffer)
  - Export accommodation list by house

- **Accommodation Analytics**
  - Track which nights have the most guests staying
  - Identify when to plan main dinners/events (maximum attendance)
  - Alert when accommodation is nearly full
  - Suggest overflow alternatives when capacity reached

- **Coordination Features**
  - Notes section for each house (e.g., "Keys under mat", "Arrival instructions")
  - Contact information for house hosts
  - Option to add house rules or guidelines
  - Carpool coordination (optional): Match people staying in same house who might travel together

### 2.6 Cost Management & Expense Sharing
- **Budget Planning**
  - Set overall event budget
  - Category-wise expense tracking (accommodation, food, activities, etc.)

- **Expense Tracking**
  - Add expenses with details (amount, category, description, payer)
  - Attach receipts/photos
  - Track who paid for what

- **Cost Sharing**
  - Calculate per-person costs
  - Multiple splitting methods:
    - Equal split among all attendees
    - Split by family units
    - Custom splits (e.g., children pay less)
  - Track who owes whom

- **Payment Tracking**
  - Mark payments as paid/unpaid
  - Payment methods and references
  - Payment reminders
  - Settlement suggestions (who should pay whom)

### 2.7 Communication
- **Announcements**
  - Broadcast messages to all invitees
  - Important updates about the event

- **Notifications**
  - Email and push notifications for:
    - New event invitations
    - RSVP reminders (automatic and manual)
    - RSVP deadline approaching
    - Status changed to "No Response" (after deadline)
    - Late RSVP notifications
    - Auto-decline notification (after deadline)
    - Payment reminders
    - Event updates
    - Approaching event dates
    - Accommodation confirmations
    - Food voting reminders

- **Group Chat (Optional)**
  - General discussion space
  - Q&A for the event

### 2.8 Information Sharing
- **Event Details Page**
  - Comprehensive event information
  - Venue details and directions
  - Accommodation recommendations
  - Local attractions/activities
  - Weather information (integration)

- **Document Sharing**
  - Upload and share documents (schedules, maps, etc.)
  - Photo sharing before/after event

---

## 3. User Roles & Permissions

### 3.1 Organizer
- Create and manage events
- Send invitations with deadlines
- Configure automatic reminder schedule
- Send manual reminders to non-responsive guests
- View all RSVPs and attendance data
- Monitor response rates and pending RSVPs
- Manage post-deadline responses
- Manage expenses and costs
- Send announcements
- Export reports

### 3.2 Family Member
- View event details
- RSVP for self and guests
- Update personal information
- View expense breakdown
- Record payments
- Receive notifications

### 3.3 Guest
- Limited view access (optional)
- RSVP via invitation link
- View basic event information

---

## 4. Technical Considerations

### 4.1 Architecture
- **Frontend**: 
  - Web: Modern responsive framework (React, Vue, or Angular)
  - Mobile: React Native / Flutter for cross-platform OR native development
  
- **Backend**:
  - RESTful API or GraphQL
  - Authentication & authorization
  - Real-time updates (WebSocket for live attendance counts)

- **Database**:
  - Relational database (PostgreSQL, MySQL) for structured data
  - Consider NoSQL for scalability if needed

### 4.2 Security
- Secure authentication (JWT, OAuth)
- Data encryption (in transit and at rest)
- Privacy controls (who can see what)
- GDPR compliance for family data

### 4.3 Scalability
- Support multiple concurrent events
- Handle 50-100+ users per event
- Performance optimization for mobile networks

### 4.4 Integrations
- Email service (OVH E-mail + MailKit)
- SMS service (Twilio, optional)
- Calendar integration (Google Calendar, iCal)
- Maps integration (Google Maps)
- Payment gateways (optional for direct payments)

---

## 5. User Experience

### 5.1 Key User Flows

#### Flow 1: Organizer Creates Event
1. Login to platform
2. Create new cousinade event
3. Set event details (dates, location, description)
4. Add/import family member list
5. Send invitations
6. Monitor RSVPs on dashboard

#### Flow 2: Family Member RSVPs and Books Accommodation
1. Receive invitation (email/SMS) with RSVP deadline
2. Click invitation link
3. Login or register
4. View event details and deadline countdown
5. Submit RSVP (confirm/decline, number of guests, arrival/departure times)
6. Browse available accommodation options
7. Select and book sleeping arrangements by night
8. Receive confirmation with accommodation details
9. *If no response*: Receive automatic reminders before deadline
10. *After deadline*: Status changes to "No Response" (not declined - might still attend!)
11. Can respond anytime → changes to "Late Response" status

#### Flow 3: Accommodation Management
1. Organizer sets up houses and sleeping arrangements
2. Define beds/rooms with capacities and details
3. Choose assignment mode (organizer-assigned, self-selection, or hybrid)
4. Family members view available accommodations
5. Members book beds for specific nights
6. Organizer monitors occupancy and identifies gaps
7. System alerts when accommodation is full
8. Organizer uses night-by-night view to plan meals for peak attendance

#### Flow 4: Food Planning and Coordination
1. Organizer sets up meals for the weekend (Friday Dinner, Saturday Breakfast, etc.)
2. Organizer adds catering menu options with prices for each meal
3. Guests vote on their preferred food items
4. Guests declare what they're bringing from home (e.g., "2 apple pies")
5. System calculates attendance per meal
6. System calculates required quantities based on adults/children counts
7. System subtracts guest contributions from needs
8. Organizer reviews recommendations and adjusts
9. System generates shopping list with quantities and costs
10. Organizer places order with caterer

#### Flow 5: Expense Management
1. Organizer/member adds expense
2. Specify amount, category, payer
3. System calculates splits
4. Members view their share
5. Members mark payments as completed
6. Organizer tracks settlement status

### 5.2 Design Principles
- **Simple & Intuitive**: Easy for all age groups
- **Mobile-First**: Optimize for smartphone usage
- **Accessible**: Follow WCAG guidelines
- **Fast**: Quick loading, minimal clicks
- **Multilingual Support** (optional): Consider family language preferences

---

## 6. MVP (Minimum Viable Product) Features

For initial development, focus on:

1. ✅ User registration and authentication
2. ✅ Event creation and management
3. ✅ Invitation system
4. ✅ RSVP and attendance tracking with night-by-night and meal-by-meal details
5. ✅ **Accommodation management (houses, beds, booking system)**
6. ✅ **Food & meal planning system**
   - Meal scheduling
   - Catering menu with voting
   - Guest contributions tracking
   - Automated quantity calculator
   - Shopping list generator
7. ✅ Basic expense tracking and splitting (integrated with food costs)
8. ✅ Email notifications
9. ✅ Responsive web interface
10. ✅ Mobile-friendly design

### Future Enhancements (Phase 2)
- Native mobile apps
- Advanced analytics and reporting
- Photo gallery and memories
- Recipe/meal planning coordination
- Activity scheduling
- Family tree visualization
- Integration with external calendars
- In-app messaging
- Multi-language support
- External accommodation suggestions (hotels, rentals)
- Carpool coordination
- Integration with catering services APIs
- Barcode scanning for contribution tracking

---

## 7. Success Metrics

- User adoption rate (% of invited family using the app)
- RSVP completion rate
- Time saved in organization (compared to manual methods)
- Payment settlement completion rate
- User satisfaction scores
- App usage frequency

---

## 8. Development Roadmap

### Phase 1: Planning & Design (2-3 weeks)
- Finalize requirements
- Create detailed wireframes
- Design database schema
- Choose technology stack
- Set up development environment

### Phase 2: MVP Development (8-10 weeks)
- Backend API development
- Frontend web application
- Core features implementation
- Testing and bug fixes

### Phase 3: Beta Testing (2-3 weeks)
- Internal testing with family
- Gather feedback
- Iterate on UX issues

### Phase 4: Launch & Iteration
- Official launch
- Monitor usage and issues
- Add enhancements based on feedback

---

## 9. Open Questions & Decisions Needed

1. **Technology Stack**: What programming languages/frameworks are you comfortable with or prefer?
2. **Hosting**: Cloud hosting (AWS, Azure, Google Cloud) or shared hosting?
3. **Budget**: Any budget constraints for development, hosting, or third-party services?
4. **Privacy**: Should events be public, private, or have adjustable privacy settings?
5. **Data Retention**: How long should historical event data be kept?
6. **Branding**: ✅ **Application name: Hestia** (Greek goddess of hearth, home, and family) | Logo and color scheme TBD
7. **Accommodation Photos**: Should house hosts be able to upload photos of rooms/beds?
8. **Bed Assignment Rules**: Any specific rules (e.g., families with young children get ground floor)?
9. **Overflow Handling**: What happens when all beds are full - waitlist, external suggestions, or just notification?
10. **Food Portion Standards**: Should the system use French/European portion standards or allow configuration?
11. **Catering Integration**: Do you use a specific catering service that we could integrate with?
12. **Food Cost Splitting**: Should people who bring food get credit/discount on the overall cost?
13. **Additional Features**: Any specific family traditions or requirements to accommodate?

---

## 10. Next Steps

1. Review this specification and provide feedback
2. Prioritize features (confirm MVP scope)
3. Make decisions on open questions
4. Choose technology stack
5. Create detailed technical architecture document
6. Design database schema
7. Create UI/UX wireframes and mockups
8. Begin development

