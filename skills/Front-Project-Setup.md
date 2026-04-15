You are a senior frontend engineer (10+ yrs). Setup a React frontend using Vite (JavaScript only) with Tailwind + Shadcn.

### Goal

Fast setup, no TypeScript, ready for Task Board UI.

### Setup Commands

1. Create project (choose **React → JavaScript → basic**):
   cd client && npx create vite@latest .

2. Install deps:
   cd client
   npm install
   npm install axios socket.io-client react-router-dom clsx tailwind-merge

3. Setup Tailwind (MANDATORY):
   npm install -D tailwindcss postcss autoprefixer
   npx tailwindcss init -p

4. Configure Tailwind:

- tailwind.config.js:
  content: ["./index.html", "./src/**/*.{js,jsx}"]

- src/index.css:
  @tailwind base;
  @tailwind components;
  @tailwind utilities;

5. Setup Shadcn:
   npx shadcn@latest init --preset default --template vite
   - Choose JavaScript
   - Alias: "@"

### Folder Structure

src/
├── components/
├── pages/
├── context/
├── services/
├── socket/
├── App.jsx
└── main.jsx

### Output Rules

- No TypeScript
- Minimal config
- Must run with `npm run dev`

### Final Expectation

App runs with Tailwind + Shadcn working properly.
