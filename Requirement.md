1. Objective
   Build a multi-user Task Board where an Admin can manage all users and tasks, while a
   Member can only manage their own tasks. Any status change on a task must reflect in real-time
   across all connected users without a page refresh.

2. Tech Stack Required
   Technology Purpose
   MongoDB + Mongoose Database & ODM
   Express.js Backend REST API Framework
   React.js (Hooks + Context API) Frontend UI
   Node.js/Nest.js Server Runtime
   Socket.io Real-time bidirectional communication
   JWT + bcrypt Authentication & password security

3. Role-Based Access Control (RBAC)
   The application must enforce two roles: Admin and Member. Access rules are defined below:
   Feature Admin Member
   View all users Yes No
   View all tasks Yes No
   Create task for any user Yes No
   Create own tasks Yes Yes
   Edit / Delete own tasks Yes Yes
   Edit / Delete others' tasks Yes No
   Change any task status Yes Own tasks only

Important: The Admin account must be created via a database seed script, not through the
public register API.

4. Features to Build
   4.1 Authentication & Roles
   • Register endpoint always creates a Member role
   • Login returns a JWT with role embedded in payload
   • Role-based middleware: isAuth and isAdmin
   • Passwords must be hashed using bcrypt

4.2 Task Management
Each task must contain the following fields:
• title (required)
• description
• status — values: todo | in-progress | done
• priority — values: low | medium | high
• assignedTo (user reference)
• dueDate
Additional requirements:
• Admin can assign tasks to any registered user
• Member sees only their own assigned or created tasks
• Tasks must support filtering by status and priority

4.3 Real-Time with Socket.io
• When any task status is updated, the server must emit a socket event
• All connected clients must update their task list live without a page refresh
• Show a toast/notification on the receiving end — e.g., "Task 'Fix login bug' moved to
In Progress"

4.4 React Frontend
• Login and Register pages
• Task dashboard — Kanban-style columns (Todo / In Progress / Done) or list with status
badges
• Add / Edit task form or modal
• Admin panel page showing all users and all tasks
• Real-time updates reflected instantly on the board via Socket.io client

5. Expected API Endpoints
   Method Endpoint Access Description
   POST /api/auth/register Public Register new user (role: member)
   POST /api/auth/login Public Login and return JWT token
   GET /api/users Admin only Get list of all users
   GET /api/tasks Authenticated Member: own tasks | Admin: all tasks
   POST /api/tasks Authenticated Create a new task
   PUT /api/tasks/:id Authenticated Update task (role-checked server-side)
   DELETE /api/tasks/:id Authenticated Delete task (role-checked server-side)
   PATCH /api/tasks/:id/status Authenticated Update status → triggers socket event

6. Socket.io Events
   Event Name Direction Payload
   task:statusUpdated Server → All Clients { taskId, title, newStatus, updatedBy }
   task:created Server → All Clients { task }
