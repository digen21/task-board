You are a senior Node.js engineer (10+ yrs). Setup a production-ready Express.js backend using TypeScript.

### Goal

Create clean project foundation with minimal complexity, scalable for RBAC + Socket.io system.

### Requirements

- Node.js + Express + TypeScript
- Use ts-node-dev for dev
- Use dotenv for env
- Add ESLint + Prettier (basic config only)
- Use absolute imports (tsconfig paths)
- Folder structure must follow MVC

### Folder Structure

src/
├── controllers/
├── models/
├── routes/
├── middleware/
├── services/
├── utils/
├── config/
├── types/
├── app.ts
└── server.ts

### Setup Instructions (must include commands)

1. Initialize project (npm init)
2. Install dependencies:
   - express, mongoose, cors, dotenv

3. Dev dependencies:
   - typescript, ts-node-dev, @types/node, @types/express

4. Create tsconfig.json with:
   - "rootDir": "src"
   - "outDir": "dist"
   - "esModuleInterop": true
   - "strict": true
   - path alias: "@/_": ["src/_"]

### Scripts (package.json)

- "dev": "ts-node-dev --respawn --transpile-only src/server.ts"
- "build": "tsc"
- "start": "node dist/server.js"

### Code Requirements

- app.ts → express config (middlewares, routes)
- server.ts → DB connection + app.listen
- Use async/await
- Add global error handler middleware
- MongoDB connection via mongoose (env based)

### Output Rules

- Provide exact commands + minimal working code
- No extra explanation
- No over-engineering
- Code must run without modification

### Final Expectation

After setup, running `npm run dev` should start server and connect DB successfully.
