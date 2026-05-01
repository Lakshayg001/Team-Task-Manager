# Team Task Manager

This is a full-stack Team Task Manager web application built with React, Node.js, Express, and SQLite.

## Features
- **Authentication**: Sign up and login with secure JWT authentication.
- **Role-based Access**: Users can be either `Admin` or `Member`.
- **Project Management**: Admins can create new projects.
- **Task Management**: Admins can create tasks and assign them to members.
- **Task Tracking**: Members can view their assigned tasks and update their status (Pending -> In Progress -> Completed).
- **Dashboard**: A clean, modern, and beautiful dashboard to get a quick overview of pending, in-progress, and completed tasks.

## Technology Stack
- **Frontend**: React, Vite, Axios, React Router Dom, Lucide-React for icons, Vanilla CSS with custom modern properties.
- **Backend**: Node.js, Express, Sequelize (ORM), SQLite (Database), JSONWebToken for auth, bcryptjs for password hashing.

## How to Run

### 1. Start the Backend
Open a terminal and navigate to the `backend` folder:
```bash
cd backend
npm install
node server.js
```
The backend server will run on `http://localhost:5000`.

### 2. Start the Frontend
Open another terminal and navigate to the `frontend` folder:
```bash
cd frontend
npm install
npm run dev
```
The frontend application will typically be available on `http://localhost:5173`.

## Roles & Testing
To test the application, you can create two accounts using the Signup page:
1. **Admin Account**: Select `Admin` role during signup. You will be able to create projects and assign tasks to others.
2. **Member Account**: Select `Member` role during signup. You will be able to see the projects and tasks assigned to you, and update the task status.
