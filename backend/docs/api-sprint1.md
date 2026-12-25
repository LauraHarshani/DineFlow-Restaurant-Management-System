# DineFlow Backend — Sprint 1 API Docs

Base URL: http://localhost:5000
Header: Authorization: Bearer <jwt_token>

Auth:
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/auth/me
- PATCH /api/auth/profile
- PATCH /api/auth/change-password

Employees (SUPER_ADMIN / MANAGER / HR_ADMIN):
- GET /api/employees
- GET /api/employees/:id
- POST /api/employees
- PATCH /api/employees/:id
- DELETE /api/employees/:id

Note: Email/OTP password reset is planned for a later sprint.