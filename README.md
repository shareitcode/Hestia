# Hestia 🏛️

**Family Reunion Management Application**

Named after the Greek goddess of hearth, home, and family, Hestia is a comprehensive web and mobile application designed to help organize family gatherings (couisinades) with 30+ members.

## 🎯 Purpose

Hestia simplifies the organization of multi-day family events by managing:
- 📋 RSVP tracking with smart reminders
- 🏠 Accommodation booking across multiple family houses
- 🍽️ Food planning with catering voting and guest contributions
- 💰 Cost sharing and expense tracking

## 🚀 Features

### Core Features
- **Smart RSVP System** - Automated reminders, deadline tracking, dual scenario planning (confirmed + buffer)
- **Accommodation Management** - Multi-house bed booking with real-time availability
- **Food & Meal Planning** - Catering menu voting, guest contribution tracking, smart quantity calculator
- **Cost Management** - Transparent expense tracking and intelligent cost splitting

### Key Differentiators
- **Dual Scenario Planning** - Always see "confirmed" vs "with buffer" counts for realistic planning
- **Smart Reminders** - Automated + manual reminders for non-responsive guests
- **Guest Contributions** - Track what family members are bringing to avoid duplicates
- **Meal-by-Meal Planning** - Know exactly who's attending each meal

## 📁 Project Structure

```
Hestia/
├── docs/              # All documentation
│   ├── specifications/   # Feature specs and requirements
│   ├── architecture/     # Technical architecture docs
│   ├── api/             # API documentation
│   └── design/          # UI/UX designs and wireframes
├── src/               # Source code
│   ├── backend/         # Backend API code
│   ├── frontend/        # Web application code
│   ├── mobile/          # Mobile app code
│   └── shared/          # Shared utilities and types
├── assets/            # Static assets
│   ├── images/          # Images and graphics
│   ├── icons/           # Icons and logos
│   └── fonts/           # Custom fonts
├── tests/             # Test suites
│   ├── unit/            # Unit tests
│   ├── integration/     # Integration tests
│   └── e2e/             # End-to-end tests
└── config/            # Configuration files

```

## 📚 Documentation

- [Full Specification](./docs/specifications/hestia-specification.md) - Complete feature specifications
- Architecture (Coming soon)
- API Documentation (Coming soon)
- Design System (Coming soon)

### Building the Documentation Site

Hestia uses [DocFX](https://dotnet.github.io/docfx/) to render all documentation as a browsable website.

```bash
# Build the site (output → _site/)
DOTNET_ROOT=$(dirname $(which dotnet)) docfx build docfx.json

# Build + serve locally at http://localhost:8080
DOTNET_ROOT=$(dirname $(which dotnet)) docfx docfx.json --serve
```

## 🛠️ Technology Stack

To be decided - See open questions in specification document.

## 👥 Target Users

- **Organizers**: Family members coordinating the event (1-3 people)
- **Family Members**: All invited relatives and their guests (30+ people)
- **Guests**: Partners, children, friends brought by family members

## 📊 Project Status

**Phase**: Planning & Specification ✅  
**Next Steps**: 
1. Finalize technology stack
2. Database schema design
3. UI/UX wireframes
4. Development roadmap

## 📝 License

To be determined

## 🤝 Contributing

Project currently in planning phase.

---

*Hestia - Rassemblez votre famille* 🔥
