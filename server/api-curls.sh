#!/bin/bash

# Configuration (Replace variables as needed)
BASE_URL="http://localhost:5000/api"
TOKEN="YOUR_ACCESS_TOKEN_HERE" # Put your token string here if manually testing, or use cookie format below.

# 1. Register new user (role: member)
echo -e "\n--- Register User ---"
curl -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'

# 2. Login user
echo -e "\n\n--- Login User ---"
curl -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'

# -------------------------------------------------------------
# Protected Routes.
# Since auth uses cookies, pass the JWT directly using the Cookie header!
# -------------------------------------------------------------

# 3. Get list of all users (Admin only)
echo -e "\n\n--- Get All Users ---"
curl -X GET "$BASE_URL/users" \
  -H "Cookie: accessToken=$TOKEN"

# 4. Get tasks (Authenticated Member: own tasks | Admin: all tasks)
echo -e "\n\n--- Get All Tasks ---"
curl -X GET "$BASE_URL/tasks" \
  -H "Cookie: accessToken=$TOKEN"

# 5. Create a new task (Authenticated)
echo -e "\n\n--- Create Task ---"
curl -X POST "$BASE_URL/tasks" \
  -H "Cookie: accessToken=$TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Build UI Application",
    "description": "Create the Kanban board properly.",
    "status": "todo",
    "priority": "high",
    "dueDate": "2026-05-01"
  }'

# 6. Update task (role-checked server-side)
# Replace TASK_ID_HERE with a real ObjectID
echo -e "\n\n--- Update Task ---"
curl -X PUT "$BASE_URL/tasks/TASK_ID_HERE" \
  -H "Cookie: accessToken=$TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Build Real-Time UI",
    "description": "Hook up socket.io on the frontend.",
    "priority": "high"
  }'

# 7. Delete task (role-checked server-side)
echo -e "\n\n--- Delete Task ---"
curl -X DELETE "$BASE_URL/tasks/TASK_ID_HERE" \
  -H "Cookie: accessToken=$TOKEN"

# 8. Update task status (triggers socket event)
echo -e "\n\n--- Update Task Status ---"
curl -X PATCH "$BASE_URL/tasks/TASK_ID_HERE/status" \
  -H "Cookie: accessToken=$TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in-progress"
  }'
