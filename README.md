# TeamSpirit

A full-stack project and task management web application with role-based access control, smart task health tracking, activity timeline, and real-time dashboard stats.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Folder Structure](#folder-structure)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [Seed Demo Data](#seed-demo-data)
- [Sample Users](#sample-users)
- [API Reference](#api-reference)
- [Role-Based Access](#role-based-access)
- [Dashboard](#dashboard)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

---

## Overview

TeamSpirit lets teams create projects, manage members, assign tasks, and track progress from a clean and responsive UI. Admins have full control over projects and tasks. Members can view their assigned work and update task statuses. The dashboard provides live stats, task health indicators, priority badges, and a recent activity timeline.

---

## Tech Stack

| Layer      | Technology                                          |
|------------|-----------------------------------------------------|
| Backend    | Python 3.10+, FastAPI, Motor (async MongoDB driver) |
| Frontend   | React 19, Vite, Chakra UI v2, Lucide Icons, Axios   |
| Database   | MongoDB Atlas (free tier supported)                 |
| Auth       | JWT (python-jose), bcrypt                           |
| Deployment | Railway (backend), Vercel (frontend)                |

---

## Features

- Authentication — Signup and Login with JWT tokens, bcrypt password hashing
- Projects — Create projects, add or remove team members, view project details
- Tasks — Create tasks, assign to members, set due dates, priority, and update status
- Task Health — Automatic health detection: Overdue, At Risk (due within 2 days), On Track
- Priority System — High, Medium, Low priority with subtle badge indicators
- Activity Timeline — Logs project creation, task assignment, and status updates
- Dashboard — Live stats with insights like overdue count and due-soon count
- Role-Based Access — Admin has full access; Members have scoped read and write access
- Kanban Project View — Tasks grouped by Pending, In Progress, and Completed
- Responsive Design — Works on desktop, tablet, and mobile
- Quick Demo Login — One-click credential fill for demo accounts on the login page

---

## Folder Structure

```
team-spirit/
|
|-- backend/
|   |-- core/
|   |   |-- database.py          # Motor async MongoDB client and collection references
|   |   `-- security.py          # JWT creation, validation, password hashing, role guards
|   |-- models/
|   |   `-- schemas.py           # All Pydantic v2 request and response models
|   |-- routers/
|   |   |-- auth.py              # POST /auth/signup, POST /auth/login
|   |   |-- projects.py          # Project CRUD and member management
|   |   |-- tasks.py             # Task CRUD, health logic, GET /tasks/dashboard/stats
|   |   |-- activities.py        # GET /activities — recent activity timeline
|   |   `-- users.py             # GET /users, GET /users/me
|   |-- .env                     # Environment variables
|   |-- main.py                  # FastAPI app, CORS middleware, router registration
|   |-- requirements.txt         # Python dependencies
|   `-- seed.py                  # One-time script to populate realistic demo data
|
`-- frontend/
    |-- src/
    |   |-- api/
    |   |   `-- axios.js         # Axios instance with base URL and JWT interceptor
    |   |-- components/
    |   |   |-- Layout.jsx       # Fixed sidebar with mobile drawer
    |   |   `-- ProtectedRoute.jsx  # Redirects unauthenticated users to login
    |   |-- context/
    |   |   `-- AuthContext.jsx  # Global auth state: user, login, signup, logout
    |   |-- pages/
    |   |   |-- Auth.jsx         # Unified login and signup page with toggle
    |   |   |-- Dashboard.jsx    # Stats, insights, project cards, task list, activity feed
    |   |   |-- Projects.jsx     # Project list and create project modal
    |   |   `-- ProjectView.jsx  # Kanban board, task creation, member management
    |   |-- App.jsx              # React Router routes
    |   |-- main.jsx             # React entry point with ChakraProvider
    |   |-- theme.js             # Chakra UI custom theme
    |   `-- index.css            # Base styles and Inter font import
    |-- .env                     # VITE_API_URL
    |-- index.html
    |-- package.json
    |-- tailwind.config.js
    |-- postcss.config.js
    `-- vite.config.js
```

---

## Prerequisites

| Tool    | Minimum Version | Check Command      |
|---------|-----------------|--------------------|
| Python  | 3.10+           | `python --version` |
| pip     | 22+             | `pip --version`    |
| Node.js | 18+             | `node --version`   |
| npm     | 9+              | `npm --version`    |
| MongoDB | Atlas account   | cloud, no install  |

---

## Environment Variables

### backend/.env

```
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/teamspirit?retryWrites=true&w=majority
JWT_SECRET=your_secret_key_here
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080
```

| Variable                      | Description                                  |
|-------------------------------|----------------------------------------------|
| MONGO_URI                     | MongoDB Atlas connection string              |
| JWT_SECRET                    | Secret key used to sign JWT tokens           |
| JWT_ALGORITHM                 | Signing algorithm, keep as HS256             |
| ACCESS_TOKEN_EXPIRE_MINUTES   | Token lifetime in minutes, 10080 = 7 days   |

### frontend/.env

```
VITE_API_URL=http://localhost:8000
```

---

## Backend Setup

```bash
# Navigate to the backend folder
cd team-spirit/backend

# Create and activate a virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Seed demo data (run once)
python seed.py

# Start the development server
python -m uvicorn main:app --reload
```

| URL                        | Description                       |
|----------------------------|-----------------------------------|
| http://localhost:8000      | API root                          |
| http://localhost:8000/docs | Swagger UI — interactive API docs |
| http://localhost:8000/redoc| ReDoc — alternative API docs      |

---

## Frontend Setup

```bash
# Navigate to the frontend folder
cd team-spirit/frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

| URL                   | Description         |
|-----------------------|---------------------|
| http://localhost:5175 | React app (Vite dev)|

Make sure the backend is running before opening the frontend.

---

## Seed Demo Data

The seed script clears existing data and inserts 5 users, 4 projects, 15 tasks with mixed statuses, and 10 activity logs so the dashboard shows real data immediately.

```bash
cd team-spirit/backend
python seed.py
```

Expected output:

```
Seed data inserted successfully!
Admin:  admin@teamspirit.com / admin123
Member: riya@teamspirit.com / member123
Member: rahul@teamspirit.com / member123
Member: sneha@teamspirit.com / member123
Member: arjun@teamspirit.com / member123
```

Re-running seed.py will wipe and re-create all data.

---

## Sample Users

| Role   | Name         | Email                    | Password   |
|--------|--------------|--------------------------|------------|
| Admin  | Riti Rai     | admin@teamspirit.com     | admin123   |
| Member | Riya Verma   | riya@teamspirit.com      | member123  |
| Member | Rahul Singh  | rahul@teamspirit.com     | member123  |
| Member | Sneha Patel  | sneha@teamspirit.com     | member123  |
| Member | Arjun Mehta  | arjun@teamspirit.com     | member123  |

The login page has Quick Demo Login buttons that auto-fill credentials — click and hit Sign In.

---

## API Reference

### Auth

| Method | Endpoint     | Auth Required | Description                   |
|--------|--------------|---------------|-------------------------------|
| POST   | /auth/signup | No            | Register a new user           |
| POST   | /auth/login  | No            | Login and receive a JWT token |

### Projects

| Method | Endpoint               | Auth  | Description                       |
|--------|------------------------|-------|-----------------------------------|
| POST   | /projects              | Admin | Create a new project              |
| GET    | /projects              | Any   | List projects scoped by role      |
| GET    | /projects/{id}         | Any   | Get a single project with members |
| PUT    | /projects/{id}/members | Admin | Replace the project member list   |

### Tasks

| Method | Endpoint              | Auth  | Description                                          |
|--------|-----------------------|-------|------------------------------------------------------|
| POST   | /tasks                | Admin | Create a task and assign it                          |
| GET    | /tasks                | Any   | List tasks scoped by role                            |
| PUT    | /tasks/{id}           | Any   | Update task — Admin: all fields, Member: status only |
| GET    | /tasks/dashboard/stats| Any   | Get total, completed, pending, overdue, dueSoon      |

### Activities

| Method | Endpoint     | Auth | Description                    |
|--------|--------------|------|--------------------------------|
| GET    | /activities  | Any  | Get last 10 activity log items |

### Users

| Method | Endpoint  | Auth  | Description                      |
|--------|-----------|-------|----------------------------------|
| GET    | /users    | Admin | List all registered users        |
| GET    | /users/me | Any   | Get the currently logged-in user |

---

## Role-Based Access

| Action                        | Admin | Member              |
|-------------------------------|-------|---------------------|
| Register and Login            | Yes   | Yes                 |
| View own profile              | Yes   | Yes                 |
| List all users                | Yes   | No                  |
| Create project                | Yes   | No                  |
| View all projects             | Yes   | No                  |
| View assigned projects        | Yes   | Yes                 |
| Add or remove project members | Yes   | No                  |
| Create task                   | Yes   | No                  |
| Assign task to member         | Yes   | No                  |
| Update any task field         | Yes   | No                  |
| Update status of own task     | Yes   | Yes                 |
| View dashboard stats          | Yes   | Yes, scoped to self |

---

## Dashboard

The dashboard at /dashboard shows:

- 4 stat cards — Total, Completed, Pending, Overdue task counts
- Insight bar — "X tasks overdue" and "X tasks due soon" alerts
- Project cards — Recent projects with member count and links to project view
- Task list — All visible tasks with filter tabs: All, Pending, Completed, Overdue, At Risk
- Task health badge — Overdue, At Risk, On Track on every task row
- Priority badge — High, Medium, Low on every task row
- Recent Activity panel — Last 10 actions with user name and relative timestamp

---

## Deployment

### Backend on Railway

1. Push the backend folder to a GitHub repository
2. Go to railway.app, create a new project, and deploy from the GitHub repo
3. Set the root directory to backend
4. Add environment variables from backend/.env in the Railway dashboard
5. Set the start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`

### Frontend on Vercel

1. Push the frontend folder to a GitHub repository
2. Go to vercel.com, create a new project, and import the GitHub repo
3. Set the root directory to frontend
4. Add environment variable: `VITE_API_URL=https://your-railway-backend-url`
5. Deploy

### MongoDB Atlas

- Go to Network Access and add IP 0.0.0.0/0 to allow Railway's dynamic IPs
- Use a dedicated database user with read and write access only
- Enable Atlas Backups for production data safety

---

## Troubleshooting

| Problem                      | Cause                    | Fix                                                        |
|------------------------------|--------------------------|------------------------------------------------------------|
| CORS error in browser        | Frontend origin blocked  | Check that backend is running and CORS allows all origins  |
| 401 Unauthorized             | JWT expired or missing   | Log out and log back in                                    |
| MongoDB connection timeout   | IP not whitelisted       | Add 0.0.0.0/0 in Atlas Network Access                     |
| Dashboard shows all zeros    | No data in DB            | Run python seed.py                                         |
| Module not found errors      | venv not activated       | Run venv\Scripts\activate on Windows                       |
| npm run dev fails            | Node modules missing     | Run npm install first                                      |
| 422 Unprocessable Entity     | Invalid request body     | Check API Reference for correct field names and types      |
| Members cannot see projects  | Not added to project     | Admin must add them via Manage Members in the project view |
| python seed.py fails         | Wrong working directory  | Run from inside team-spirit/backend/                       |

---

## License

MIT — free to use, modify, and distribute.

---

Written by Riti Rai
"# TeamSpirit" 
