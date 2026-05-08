# Goal Description

The objective is to execute Phase 1 (Foundation) of the Government Asset Management System (GAMS). This phase will establish the core technical architecture, the base asset registry, Role-Based Access Control (RBAC), lifecycle management, transfer workflows, and basic reporting. We will use a modern stack: **React.js with TypeScript** for the frontend, **Node.js (Express) with TypeScript** and **Prisma ORM** for the backend, and **PostgreSQL** as the primary database. 

## Status: Confirmed
The backend stack selection (Node.js/Express/TypeScript/Prisma) has been confirmed. We are proceeding with a monorepo structure.

## Proposed Changes

### Project Initialization & Architecture Layout

#### [NEW] `package.json`
Root package.json configured for npm workspaces setting up `frontend` and `backend` directories.

#### [NEW] `shared/types.ts`
Shared TypeScript interfaces delineating Asset types, User roles, and Transfer Request enums to remain in sync between frontend and backend.

### Backend: Database & API Core (Node.js/Express)

#### [NEW] `backend/prisma/schema.prisma`
Database schema modeling:
- `User` (id, name, email, role, departmentId)
- `Department` (id, name, location)
- `Asset` (id, customAssetId, category, description, purchaseDate, purchaseValue, status, departmentId, custodianId)
- `TransferRequest` (id, assetId, fromDept, toDept, status, approvedBy)
- `AuditLog` (id, action, userId, entity, entityId, oldData, newData)

#### [NEW] `backend/src/server.ts`
Express server entry point, global middleware (CORS, body parser), and API route aggregation.

### Backend: Security & Admin Core

#### [NEW] `backend/src/utils/db.ts`
Prisma client singleton instantiation.

#### [NEW] `backend/src/middleware/authMiddleware.ts`
- `authenticateToken`: Verifies JWT access tokens.
- `authorizeRole(roles)`: Enforces RBAC (e.g., Super Admin can access user management).

#### [NEW] `backend/src/middleware/auditMiddleware.ts`
Automatically intercepts `POST`, `PUT`, `DELETE` requests (or specific routes), diffs the changes, and writes to the `AuditLog` table.

#### [NEW] `backend/src/controllers/authController.ts`
Handles `/api/auth/login` (verifies bcrypt password, issues JWT) and `/api/auth/me` (returns current user profile).

#### [NEW] `backend/src/controllers/adminController.ts`
CRUD operations for Users (`/api/admin/users`) and Departments (`/api/admin/departments`). Restricted to `SUPER_ADMIN`.

### Backend: Asset Core

#### [NEW] `backend/src/controllers/assetController.ts`
CRUD operations for the Asset Registry. Includes logic for generating the `KA-{DEPT}-{YEAR}-{SEQUENCE}` Asset ID and triggering QR code generation.

#### [NEW] `backend/src/controllers/transferController.ts`
Endpoints managing the asset transfer state machine (Initiate Transfer -> Approve/Reject -> Digital Handover).

#### [NEW] `backend/src/controllers/reportController.ts`
Endpoints returning aggregated metrics (e.g., asset counts by department, total valuation, recent transfers) for dashboards.

### Frontend: Web Application (React.js)

#### [NEW] `frontend/src/App.tsx`
Main application router setup using `react-router-dom` incorporating protected routes.

#### [NEW] `frontend/src/components/layout/Sidebar.tsx`
Navigation menu adjusting dynamically based on RBAC permissions (e.g., hiding 'User Management' for non-admins).

#### [NEW] `frontend/src/pages/Dashboard.tsx`
Admin and Department-level dashboard displaying asset distribution charts and recent system activity.

#### [NEW] `frontend/src/pages/admin/UserManagement.tsx`
Admin panel for creating, editing, and disabling system users. Includes role assignment.

#### [NEW] `frontend/src/pages/admin/DepartmentManagement.tsx`
Admin panel for managing department metadata (name, location).

#### [NEW] `frontend/src/pages/assets/AssetRegistry.tsx`
Paginated, searchable table of all assets matching the user's scope.

#### [NEW] `frontend/src/pages/assets/AssetForm.tsx`
Multi-step form for registering a new asset or editing an existing one, strictly adhering to PRD fields.

#### [NEW] `frontend/src/pages/transfers/TransferQueue.tsx`
UI for Department Admins to review and approve/reject incoming or outgoing asset transfer requests.

#### [NEW] `frontend/src/utils/qrGenerator.ts`
Utility relying on `qrcode` library to generate and render printable QR code labels dynamically on the frontend.

## Verification Plan

### Automated Tests
- Run `npx prisma migrate dev` to verify the schema compiles and initializes on PostgreSQL.
- Create automated API tests (using Jest/Supertest) targeting the transfer workflow (ensuring standard users cannot approve high-value transfers without Admin escalation).
- Frontend component tests focusing on the QR code render logic and form validation.

### Manual Verification
- Deploy the app locally (`npm run dev`).
- Log in as an "Asset Manager", register a new test asset, and verify the `KA-DEPT-...` ID and QR code generate accurately.
- Log in as a separate Department Admin to simulate a cross-department asset transfer.
- Verify the Audit log explicitly records all these manual actions transparently.
