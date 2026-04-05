@echo off
start cmd /k "cd backend && nodemon server.js"
start cmd /k "cd frontend && npm run dev"
echo Hospital Management System is starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
