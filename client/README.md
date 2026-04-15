# Task Board - Client

Real-time Task Board frontend built with React, TypeScript, Vite, and Tailwind CSS.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **State Management:** Redux Toolkit + React Query
- **Routing:** React Router v7
- **Forms:** Formik + Yup
- **Real-time:** Socket.io Client
- **HTTP Client:** Axios
- **Icons:** Lucide React

## Project Structure

```
src/
├── assets/        # Static assets
├── components/    # Reusable UI components
│   └── ui/        # shadcn/ui components
├── context/       # React context providers
├── lib/           # Utility functions
├── pages/         # Page components
├── services/      # API and socket services
├── App.tsx        # Root app component
├── main.tsx       # Entry point
└── index.css      # Global styles
```

## Getting Started

### Prerequisites

- Node.js 18+
- Backend server running (see server/README.md)

### Installation

```bash
npm install
```

### Environment Setup

Copy `.env.example` to `.env` and configure:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Lint & Format

```bash
npm run lint
npm run format
npm run typecheck
```

## Key Features

- Role-based access control (Admin/Member)
- Real-time task status updates via Socket.io
- Task board with drag-and-drop functionality
- User authentication with JWT
- Responsive design with Tailwind CSS
