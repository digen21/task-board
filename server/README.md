# Server - Real-Time Task Board API

Backend for the Real-Time Task Board system built with Express.js, TypeScript, MongoDB, and Socket.io.

## Prerequisites

- **Node.js**: v24 or higher
- **npm** or **yarn**
- **MongoDB**: Running locally or MongoDB Atlas URI

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment file and update the values:

```bash
cp .env.example .env
```

Update the `.env` file with your configuration:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/taskboard
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

### 3. Seed Admin User (Optional)

Create an admin user for testing:

```bash
npm run seed
```

## Running the Project

### Development Mode

Start the server with hot-reload:

```bash
npm run dev
```

The server will start on `http://localhost:<PORT>` (default: 5000)

### Production Mode

Build and start the server:

```bash
npm run build
npm start
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot-reload |
| `npm run build` | Build TypeScript to JavaScript |
| `npm start` | Start production server |
| `npm run seed` | Seed admin user to database |
| `npm run lint` | Run ESLint on source files |
| `npm run format` | Format code with Prettier |

## Project Structure

```
server/
├── src/
│   ├── config/       # Configuration files
│   ├── controllers/  # Route controllers
│   ├── middlewares/  # Express middlewares
│   ├── models/       # Mongoose models
│   ├── routes/       # API routes
│   ├── services/     # Business logic
│   ├── sockets/      # Socket.io handlers
│   ├── utils/        # Utility functions
│   └── server.ts     # Entry point
├── .env.example      # Environment variables template
├── package.json      # Dependencies and scripts
└── tsconfig.json     # TypeScript configuration
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user (member role only)
- `POST /api/auth/login` - Login and get JWT token

### Users (Admin Only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Tasks
- `POST /api/tasks` - Create task
- `GET /api/tasks` - Get tasks (filtered by role)
- `GET /api/tasks/:id` - Get task by ID
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task (admin only)

## Real-Time Events

Socket.io broadcasts task status updates in real-time:

- `task:updated` - Emitted when task status changes
- `task:created` - Emitted when new task is created
- `task:deleted` - Emitted when task is deleted

## Tech Stack

- **Runtime**: Node.js v24
- **Framework**: Express.js v5
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **Auth**: JWT + bcrypt
- **Real-Time**: Socket.io
- **Validation**: Joi
- **Security**: Helmet, CORS, Rate Limiter, Express Mongo Sanitize
