# Football League Management System

A full-stack MERN application for managing football leagues, teams, fixtures, and standings.

## Tech Stack

### Backend
- Node.js & Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcrypt for password hashing

### Frontend
- React 18
- Material-UI (MUI)
- Redux Toolkit for state management
- Axios for API calls
- React Router for navigation

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd sports-management-system
```

2. Install backend dependencies
```bash
cd backend
npm install
```

3. Install frontend dependencies
```bash
cd ../frontend
npm install
```

4. Configure environment variables
- Copy `.env.example` to `.env` in the backend folder
- Update the variables with your configuration

### Running the Application

#### Development Mode

1. Start the backend server (from backend folder)
```bash
npm run dev
```

2. Start the frontend (from frontend folder)
```bash
npm start
```

The backend will run on `http://localhost:5000` and frontend on `http://localhost:3000`

## Project Structure

```
sports-management-system/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── redux/
│       ├── services/
│       └── App.js
└── README.md
```

## Features

- User authentication with role-based access control (7 role levels)
- Football league and season management
- Division and team management
- Player roster management with positions and statistics
- Match fixture scheduling and results
- Live match events (goals, cards, substitutions)
- Automatic standings calculation
- Match lineups with formations
- Comprehensive match statistics
- Notifications system
- Audit logging

## License

MIT
