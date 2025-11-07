# 🌍 Pan-African Kicks - African Nations Fantasy Football Tournament

![African Nations League](public/favicon.png)

A comprehensive fantasy football tournament management system featuring real-time match simulations, strategic squad building, and live commentary for African Nations competitions.

---

## 📋 Table of Contents

- [System Overview](#-system-overview)
- [System Rationale](#-system-rationale)
- [System Architecture](#-system-architecture)
- [System Components](#-system-components)
- [Administrator Credentials](#-administrator-credentials)
- [Prerequisites](#-prerequisites)
- [Installation & Setup](#-installation--setup)
- [Running the Application](#-running-the-application)
- [Technology Stack](#-technology-stack)
- [Features](#-features)
- [API Documentation](#-api-documentation)

---

## 🎯 System Overview

**Pan-African Kicks** is a full-stack web application that simulates an African Nations fantasy football tournament. The system allows federation representatives to register teams, build squads, and compete in knockout-style tournaments with real-time match simulations, AI-powered commentary, and live score updates via WebSockets.

---

## 💡 System Rationale

### Purpose
The application addresses the need for an engaging, interactive fantasy football platform specifically tailored to African football enthusiasts. It combines:

1. **Competitive Gaming** - Strategic squad building and tournament participation
2. **Real-Time Engagement** - Live match simulations with commentary and scores
3. **Community Building** - Federation-based team management fostering national pride
4. **Educational Value** - Understanding tournament structures, player management, and tactical decisions

### Design Philosophy
- **User-Centric Design**: Intuitive interfaces for different user roles (admins, federation reps, viewers)
- **Real-Time Interaction**: WebSocket integration for live updates without page refreshes
- **Scalability**: MongoDB for flexible data storage, Express.js for robust API handling
- **Security**: JWT authentication, role-based access control, and secure password hashing
- **Responsive Design**: Mobile-first approach using Tailwind CSS for cross-device compatibility

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  React Frontend (Vite + TypeScript)                    │     │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐            │     │
│  │  │  Pages   │  │Components│  │  Hooks   │            │     │
│  │  │  - Landing│ │ - Navbar │  │ - useApi │            │     │
│  │  │  - Bracket│ │ - Cards  │  │ - Toast  │            │     │
│  │  │  - Admin  │ │ - Forms  │  │          │            │     │
│  │  └──────────┘  └──────────┘  └──────────┘            │     │
│  │                                                        │     │
│  │  State Management: React Query + Local Storage        │     │
│  │  Styling: Tailwind CSS + shadcn/ui                    │     │
│  └────────────────────────────────────────────────────────┘     │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ HTTP/HTTPS (REST API)
                            │ WebSocket (Socket.io)
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                      APPLICATION LAYER                           │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  Express.js Server (Node.js)                           │     │
│  │                                                         │     │
│  │  ┌──────────────────────────────────────────────┐     │     │
│  │  │           Middleware Layer                   │     │     │
│  │  │  • Authentication (JWT)                      │     │     │
│  │  │  • Authorization (Role-based)                │     │     │
│  │  │  • Rate Limiting                             │     │     │
│  │  │  • Request Validation                        │     │     │
│  │  │  • Error Handling                            │     │     │
│  │  │  • Logging (Winston)                         │     │     │
│  │  └──────────────────────────────────────────────┘     │     │
│  │                                                         │     │
│  │  ┌──────────────────────────────────────────────┐     │     │
│  │  │              Routes Layer                    │     │     │
│  │  │  /api/auth        - Authentication           │     │     │
│  │  │  /api/tournament  - Tournament Management    │     │     │
│  │  │  /api/teams       - Team Operations          │     │     │
│  │  │  /api/matches     - Match Simulation         │     │     │
│  │  │  /api/admin       - Admin Dashboard          │     │     │
│  │  └──────────────────────────────────────────────┘     │     │
│  │                                                         │     │
│  │  ┌──────────────────────────────────────────────┐     │     │
│  │  │           Services Layer                     │     │     │
│  │  │  • matchSimulator    - Match logic           │     │     │
│  │  │  • socketService     - Real-time updates     │     │     │
│  │  │  • knockoutResolver  - Tournament brackets   │     │     │
│  │  │  • penaltyShootout   - Tiebreaker logic      │     │     │
│  │  │  • email             - Notifications         │     │     │
│  │  └──────────────────────────────────────────────┘     │     │
│  └────────────────────────────────────────────────────────┘     │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ Mongoose ODM
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                       DATA LAYER                                 │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  MongoDB Database                                      │     │
│  │                                                         │     │
│  │  Collections:                                          │     │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐      │     │
│  │  │   Users    │  │   Teams    │  │  Matches   │      │     │
│  │  │            │  │            │  │            │      │     │
│  │  │ - Admin    │  │ - Country  │  │ - Scores   │      │     │
│  │  │ - FedReps  │  │ - Squad    │  │ - Status   │      │     │
│  │  │ - Viewers  │  │ - Ratings  │  │ - Events   │      │     │
│  │  └────────────┘  └────────────┘  └────────────┘      │     │
│  │                                                         │     │
│  │  ┌────────────────────┐  ┌────────────────────┐      │     │
│  │  │ TournamentState    │  │    Replays         │      │     │
│  │  │                    │  │                    │      │     │
│  │  │ - Current Round    │  │ - Match History    │      │     │
│  │  │ - Bracket Status   │  │ - Event Timeline   │      │     │
│  │  │ - Active Matches   │  │ - Commentary       │      │     │
│  │  └────────────────────┘  └────────────────────┘      │     │
│  └────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                             │
│  ┌──────────────┐    ┌──────────────┐                           │
│  │   Resend     │    │   Audio      │                           │
│  │   Email API  │    │   Commentary │                           │
│  └──────────────┘    └──────────────┘                           │
└─────────────────────────────────────────────────────────────────┘
```

### Architecture Flow
1. **Client** → User interacts with React frontend
2. **API Gateway** → Express.js handles HTTP requests and WebSocket connections
3. **Authentication** → JWT validates user identity and role
4. **Business Logic** → Services process match simulations, bracket management
5. **Data Persistence** → MongoDB stores users, teams, matches, tournament state
6. **Real-Time Updates** → Socket.io pushes live match events to connected clients

---

## 🔧 System Components

### Frontend Components

| Component | Description | Location |
|-----------|-------------|----------|
| **Landing Page** | Hero section, live matches, tournament stats | `src/pages/public/Landing.tsx` |
| **Bracket View** | Tournament knockout bracket visualization | `src/pages/public/Bracket.tsx` |
| **Team Management** | Squad builder, player selection | `src/pages/federation/` |
| **Admin Dashboard** | User management, tournament control | `src/pages/admin/Dashboard.tsx` |
| **Match Simulator** | Real-time match simulation with commentary | `src/pages/match/Simulate.tsx` |
| **Navbar** | Navigation with role-based menu items | `src/components/common/Navbar.tsx` |
| **UI Components** | Reusable shadcn/ui components | `src/components/ui/` |

### Backend Components

| Component | Description | Location |
|-----------|-------------|----------|
| **Authentication** | JWT-based login/register, role validation | `backend/routes/auth.js` |
| **Tournament Manager** | Bracket generation, round progression | `backend/services/tournamentBracket.js` |
| **Match Simulator** | Real-time match events, score calculation | `backend/services/matchSimulator.js` |
| **Socket Service** | WebSocket event broadcasting | `backend/services/socketService.js` |
| **Penalty Shootout** | Tiebreaker logic for drawn matches | `backend/services/penaltyShootout.js` |
| **Email Service** | Welcome emails for federation reps | `backend/services/email.js` |
| **Middleware** | Auth, rate limiting, validation | `backend/middleware/` |
| **Models** | MongoDB schemas (User, Team, Match, etc.) | `backend/models/` |

### Database Schema

#### Users Collection
```javascript
{
  id: String (unique),
  email: String (unique, lowercase),
  password: String (hashed),
  role: Enum ['admin', 'federation_rep', 'viewer'],
  name: String,
  country: String (for federation_rep),
  federation: String (for federation_rep),
  createdAt: Date
}
```

#### Teams Collection
```javascript
{
  id: String (unique),
  country: String (unique),
  manager: String,
  players: Array of Player Objects,
  formation: String (e.g., "4-3-3"),
  rating: Number (calculated from players),
  isActive: Boolean,
  createdBy: ObjectId (User reference)
}
```

#### Matches Collection
```javascript
{
  id: String (unique),
  round: String (Quarter-Final, Semi-Final, Final),
  homeTeam: String,
  awayTeam: String,
  homeScore: Number,
  awayScore: Number,
  status: Enum ['upcoming', 'live', 'completed'],
  events: Array of Match Events,
  winner: String,
  scheduledTime: Date
}
```

---

## 🔐 Administrator Credentials

### Default Admin Account

Use these credentials to access the admin dashboard:

```
Email:    admin@africup.com
Password: admin123
Role:     Administrator
```

**⚠️ IMPORTANT SECURITY NOTES:**
- Change this password immediately after first login
- Store credentials securely (use a password manager)
- Never commit credentials to version control
- In production, use environment variables for sensitive data

### Admin Access URL
- **Development**: `http://localhost:8080/admin/login`
- **Dashboard**: `http://localhost:8080/admin/dashboard`

### Admin Capabilities
- ✅ View all registered teams
- ✅ Manage tournament state (start, pause, reset)
- ✅ Start match simulations
- ✅ View match history and replays
- ✅ Manage user accounts
- ✅ Monitor system health

---

## 📦 Prerequisites

Before running the application, ensure you have the following installed:

### Required Software
- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher) or **yarn**
- **MongoDB** (v6.0 or higher)
  - Local installation OR
  - MongoDB Atlas cloud account (free tier available)
- **Git** (for cloning the repository)

### Optional Tools
- **Postman** or **Thunder Client** (for API testing)
- **MongoDB Compass** (for database visualization)
- **VS Code** (recommended IDE with ESLint and Prettier extensions)

---

## 🚀 Installation & Setup

### Step 1: Clone the Repository

```bash
git clone <YOUR_GIT_URL>
cd pan-african-kicks-main
```

### Step 2: Install Frontend Dependencies

```bash
npm install
```

### Step 3: Install Backend Dependencies

```bash
cd backend
npm install
cd ..
```

### Step 4: Configure Environment Variables

#### Backend Configuration

Create a `.env` file in the `backend/` directory:

```bash
cd backend
# Create .env file (Windows)
copy NUL .env

# Or on Mac/Linux
touch .env
```

Add the following configuration to `backend/.env`:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/pan-african-kicks
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/pan-african-kicks

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:8080

# JWT Secret (Generate a secure random string!)
JWT_SECRET=your-super-secure-jwt-secret-minimum-32-characters-long

# Email Service (Optional - Resend API)
RESEND_API_KEY=your-resend-api-key-here

# Admin Credentials
# Email: admin@africup.com
# Password: admin123
```

**🔑 Generate Secure JWT Secret:**
```bash
# Node.js method
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### Frontend Configuration

Create a `.env` file in the root directory:

```bash
# Create .env file (Windows - from root directory)
copy NUL .env

# Or on Mac/Linux
touch .env
```

Add the following configuration to `.env`:

```env
# Backend API URL
VITE_API_URL=http://localhost:5000/api

# WebSocket URL
VITE_SOCKET_URL=http://localhost:5000
```

### Step 5: Start MongoDB

#### Local MongoDB
```bash
# Windows (if MongoDB is installed as a service)
net start MongoDB

# Mac (using Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

#### MongoDB Atlas (Cloud)
1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a cluster
3. Get connection string and update `MONGODB_URI` in `.env`

### Step 6: Seed Admin User (Optional)

**Note**: If you already have an admin account in your database, you can skip this step.

```bash
cd backend
npm run seed:admin
```

Expected output:
```
✅ Connected to database
✅ Admin user created successfully!
═══════════════════════════════════════
📧 Email:    admin@africup.com
🔒 Password: admin123
👤 Role:     admin
═══════════════════════════════════════
```

---

## 🎮 Running the Application

### Development Mode

You need **two terminal windows** to run both frontend and backend:

#### Terminal 1: Start Backend Server

```bash
cd backend
npm run dev
```

Expected output:
```
🚀 Server running on port 5000
📊 Health check: http://localhost:5000/api/health
🔌 WebSocket ready for real-time updates
```

#### Terminal 2: Start Frontend Development Server

```bash
# From root directory
npm run dev
```

Expected output:
```
VITE v5.4.19  ready in 432 ms

  ➜  Local:   http://localhost:8080/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

### Access the Application

- **Frontend**: [http://localhost:8080](http://localhost:8080)
- **Backend API**: [http://localhost:5000/api](http://localhost:5000/api)
- **Health Check**: [http://localhost:5000/api/health](http://localhost:5000/api/health)
- **Admin Login**: [http://localhost:8080/admin/login](http://localhost:8080/admin/login)

### Production Build

```bash
# Build frontend
npm run build

# Preview production build
npm run preview

# Start backend in production mode
cd backend
NODE_ENV=production npm start
```

---

## 🛠️ Technology Stack

### Frontend Technologies

| Technology | Purpose | Version |
|------------|---------|---------|
| **React** | UI framework for component-based architecture | ^18.3.1 |
| **TypeScript** | Type-safe JavaScript for better development | ^5.8.3 |
| **Vite** | Fast build tool and dev server | ^5.4.19 |
| **Tailwind CSS** | Utility-first CSS framework | ^3.4.17 |
| **shadcn/ui** | High-quality React component library | Latest |
| **React Router** | Client-side routing | ^6.30.1 |
| **TanStack Query** | Data fetching and caching | ^5.83.0 |
| **Socket.io Client** | Real-time WebSocket communication | ^4.7.2 |
| **Lucide React** | Icon library | ^0.462.0 |
| **Recharts** | Data visualization charts | ^2.15.4 |
| **React Hook Form** | Form state management | ^7.61.1 |
| **Zod** | Schema validation | ^3.25.76 |

### Backend Technologies

| Technology | Purpose | Version |
|------------|---------|---------|
| **Node.js** | JavaScript runtime environment | ^18+ |
| **Express.js** | Web application framework | ^4.18.2 |
| **MongoDB** | NoSQL database | ^8.0.3 |
| **Mongoose** | MongoDB object modeling | ^8.0.3 |
| **Socket.io** | Real-time bidirectional communication | ^4.7.2 |
| **JWT** | JSON Web Tokens for authentication | ^9.0.2 |
| **bcryptjs** | Password hashing | ^3.0.2 |
| **Helmet** | Security middleware | ^7.1.0 |
| **Morgan** | HTTP request logger | ^1.10.0 |
| **Winston** | Application logging | ^3.18.3 |
| **Express Validator** | Request validation | ^7.3.0 |
| **Express Rate Limit** | API rate limiting | ^8.2.1 |
| **Resend** | Email service integration | ^6.4.0 |
| **dotenv** | Environment variable management | ^16.3.1 |

---

## ✨ Features

### Core Features

- ✅ **User Authentication & Authorization**
  - JWT-based secure authentication
  - Role-based access control (Admin, Federation Rep, Viewer)
  - Password encryption with bcrypt

- ✅ **Team Management**
  - Squad builder with 23 players per team
  - Position-specific player selection (GK, DF, MF, FW)
  - Team rating calculation
  - Formation selection (4-3-3, 4-4-2, 3-5-2)

- ✅ **Tournament System**
  - Knockout tournament bracket
  - Quarter-finals, Semi-finals, Third Place, Final
  - Automatic bracket generation
  - Real-time tournament status

- ✅ **Match Simulation**
  - AI-powered match simulation engine
  - Dynamic event generation (goals, fouls, cards)
  - Penalty shootout for tied matches
  - Match replay functionality

- ✅ **Real-Time Updates**
  - WebSocket integration via Socket.io
  - Live score updates
  - Match event broadcasting
  - Viewer count tracking

- ✅ **Admin Dashboard**
  - Tournament control panel
  - User management
  - Match history
  - System analytics

- ✅ **Responsive Design**
  - Mobile-first approach
  - Tablet and desktop optimized
  - Touch-friendly interfaces

---

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "rep@federation.org",
  "password": "SecurePass123!",
  "role": "federation_rep",
  "name": "John Doe",
  "country": "Ghana",
  "federation": "Ghana Football Association"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@africup.com",
  "password": "admin123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <jwt_token>
```

### Tournament Endpoints

#### Get Tournament Status
```http
GET /api/tournament/status
```

#### Start Tournament
```http
POST /api/admin/tournament/start
Authorization: Bearer <admin_jwt_token>
```

### Team Endpoints

#### Get All Teams
```http
GET /api/admin/teams
Authorization: Bearer <jwt_token>
```

#### Register Team
```http
POST /api/teams/register
Authorization: Bearer <federation_rep_jwt_token>
Content-Type: application/json

{
  "country": "Ghana",
  "manager": "John Doe",
  "formation": "4-3-3",
  "players": [...]
}
```

### Match Endpoints

#### Get Matches
```http
GET /api/matches
```

#### Simulate Match
```http
POST /api/matches/:matchId/simulate
Authorization: Bearer <admin_jwt_token>
```

---

## 🐛 Troubleshooting

### Common Issues

**MongoDB Connection Error**
```
Error: Failed to connect to MongoDB
```
**Solution**: Ensure MongoDB is running and the connection string in `.env` is correct.

**Port Already in Use**
```
Error: Port 5000 is already in use
```
**Solution**: Change the PORT in `backend/.env` or kill the process using the port.

**JWT Authentication Failed**
```
Error: Invalid token
```
**Solution**: Ensure JWT_SECRET is set in `backend/.env` and matches on server restart.

**Module Not Found**
```
Error: Cannot find module 'express'
```
**Solution**: Run `npm install` in both root and backend directories.

---

## 📄 License

This project is licensed under the ISC License.

---

## 👥 Contributors

- System Administrator - Initial implementation and architecture design

---

## 📞 Support

For issues, questions, or contributions:
- Check the troubleshooting section above
- Review API documentation for endpoint details
- Ensure all environment variables are correctly configured

---

**🌍 Built with passion for African football! ⚽**
