# Workessy Frontend Application

Modern React 18 single-page application powering the Workessy platform across three role-isolated portals:
1. **Candidate Portal (`/candidate`)** - Resume ingestion, profile lock, 3-category skills, Job Assist.
2. **Agency Recruiter Portal (`/agency`)** - Clients, requirement slots, candidate matching, profile reveals, wallet.
3. **Super Admin Console (`/admin`)** - Global pricing, agency verification, audit logs, AI model configuration.

## Tech Stack
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite 6
- **Styling:** Tailwind CSS
- **State Management:** Zustand
- **Routing:** React Router v6 with `ProtectedRoute` role guards
- **HTTP Client:** Axios with auto-bearer auth interceptors
- **Icons:** Lucide React

## Getting Started

### 1. Installation
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Frontend runs on `http://localhost:5173`.

### 3. Production Build
```bash
npm run build
```

## Security & Route Protection
All routes are guarded via `<ProtectedRoute allowedRoles={[...]}>`. Candidates cannot access `/agency/*` or `/admin`, and agency recruiters cannot access `/candidate` or `/admin`.
