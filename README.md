# Event Admin Dashboard Backend

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-%234ea94b.svg?style=for-the-badge&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)

A robust and scalable backend for the Event Admin Dashboard, built with Node.js, Express, and MongoDB. It provides a secure API for managing users, events, bookings, and system-wide statistics with JWT authentication.

## ✨ Features

- **🔐 Secure Authentication**: JWT-based login system for administrative access.
- **📡 RESTful API**: Clean and consistent endpoints for all dashboard resources.
- **🔄 Flexible Routing**: Supports both plural and singular route aliases for developer convenience (e.g., `/api/events` and `/api/event`).
- **📊 Real-time Stats**: Aggregated dashboard statistics for revenue and system performance.
- **⚙️ Configuration Management**: Dedicated endpoints for app-wide settings.
- **🧪 Data Seeding**: Built-in scripts to populate the database with mock data for development.

## 🛠️ Tech Stack

- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/)
- **Authentication**: [JSON Web Tokens (JWT)](https://jwt.io/)
- **Middleware**: [CORS](https://github.com/expressjs/cors), [Dotenv](https://github.com/motdotla/dotenv)

## 📂 Project Structure

```text
src/
├── db/             # Database connection logic
├── middleware/     # Authentication and request processing
├── routes/         # API route definitions
│   ├── auth.js     # Login and identity
│   ├── dashboard.js# Stats and overview
│   └── ...         # Resource-specific routes
└── index.js        # Server entry point and route registration
scripts/
└── seed.js         # Database seeding script
```

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16+)
- [MongoDB](https://www.mongodb.com/try/download/community) (Local or Atlas)

### Installation

1. **Clone and Install**
   ```bash
   npm install
   ```

2. **Configure Environment**
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/admin_dashboard
   JWT_SECRET=your_super_secret_key
   JWT_EXPIRES_IN=1d
   ```

3. **Seed the Database**
   ```bash
   npm run seed
   # Use --reset to clear existing data first
   npm run seed -- --reset
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

## 📡 API Reference

All API routes are prefixed with `/api`. Common resource routes support both singular and plural forms.

### Authentication
- `POST /api/auth/login`: Login with email and password.

### Resources (Protected)
- `GET /api/dashboard/stats`: Get dashboard overview metrics.
- `GET /api/users`: List all users.
- `GET /api/events`: List all events.
- `GET /api/bookings`: List all bookings.
- `GET /api/organizers`: List all organizers.
- `GET /api/withdrawals`: Track withdrawal requests.
- `GET /api/settings`: Fetch application settings.

### Health Check
- `GET /health`: Verify server and database connectivity.

## 📄 License

This project is for internal use. All rights reserved.


