# School Attendance Tracker Frontend

React + Vite frontend for the School Attendance Tracker backend.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL` to your backend API base URL. Example:

```env
VITE_API_URL=http://localhost:5000/api
```

## Features

- Teacher login/register/logout with JWT persistence
- Protected dashboard
- Student CRUD with filters and search
- Date-based attendance marking and editing
- Daily and student attendance reports
- Sports-themed responsive UI with 3D visual elements and scroll reveal animations
