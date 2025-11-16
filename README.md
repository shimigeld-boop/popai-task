# PopAI Task - Call Management System

A full-stack call management application built with React (TypeScript) and Node.js/Express.

## Project Structure

```
popai-task/
├── popai-task-client/    # React frontend application
└── popai-task-server/    # Node.js/Express backend API
```

## Features

### Client
- React 18 with TypeScript
- TanStack Query (React Query) for state management
- Tailwind CSS for styling
- Advanced filtering and search
- Pagination with prefetching
- Loading skeletons
- Error boundaries
- Responsive design

### Server
- Express.js REST API
- SQLite database
- TypeScript
- Pagination support
- Advanced filtering
- CORS enabled

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

#### Backend
```bash
cd popai-task-server
npm install
npm run build
npm start
```

Server runs on `http://localhost:5000`

#### Frontend
```bash
cd popai-task-client
npm install
npm run dev
```

Client runs on `http://localhost:5173`

## API Documentation

### GET /api/calls
Fetch calls with pagination and filters

Query parameters:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 100, max: 100)
- `search` - Global search across all fields
- `call_id` - Filter by call ID
- `user_id` - Filter by user ID
- `start_date` - Filter by start date (YYYY-MM-DD)
- `end_date` - Filter by end date (YYYY-MM-DD)

## Technologies Used

### Frontend
- React 18
- TypeScript
- TanStack Query (React Query)
- Axios
- Tailwind CSS
- Vite

### Backend
- Node.js
- Express
- TypeScript
- better-sqlite3
- CORS

## License

MIT
