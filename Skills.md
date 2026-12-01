# Skills & Engineering Conventions — Student Management System

This document defines the domain skills, architectural conventions, and implementation workflows for building the **Student Management System** across the **React + Vite** frontend (`student-frontend`) and **Spring Boot** backend.

---

## 1. Frontend Skill: React 19 + Vite + Tailwind CSS v4

### Stack & Tooling
- **Framework**: React 19 (`react`, `react-dom`) with functional components and hooks.
- **Bundler**: Vite 8 (`vite`, `@vitejs/plugin-react`).
- **Styling**: Tailwind CSS v4 via `@tailwindcss/vite`.
- **Linting**: ESLint 10 with `eslint-plugin-react-hooks` and `eslint-plugin-react-refresh`.

### Conventions
- **Same-Origin API Calls**: Always call relative `/api/...` paths with `credentials: "same-origin"`, `cache: "no-store"`, and `"X-Requested-With": "XMLHttpRequest"`. Never hardcode `http://localhost:8081` in `src/`.
- **Vite Dev Proxy**: `vite.config.js` proxies `/api`, `/login`, `/logout`, and `/default-ui.css` to `SPRING_BOOT_ORIGIN` (default `http://localhost:8081`), keeping session cookies on the frontend origin.
- **Request Cancellation**: Pass `AbortController.signal` into `fetch` inside `useEffect` and clean up on unmount.
- **UI State Handling**: Every data view must explicitly handle `loading`, `empty`, `401` (sign-in prompt), `403` (restricted), `404` (`PROFILE_NOT_LINKED` where applicable), and `error` (retryable) states.
- **Accessibility**: Use semantic landmarks (`<header>`, `<main>`, `<article>`, `<dl>`), `role="status"` for loading, `role="alert"` for errors, and visible focus rings (`focus-visible:outline-2`).

### Verification Commands
```bash
npm run lint    # Verify ESLint rules
npm run build   # Verify production bundle compiles cleanly
```

---

## 2. Backend Skill: Spring Boot + Spring Security + PostgreSQL

### Stack & Tooling
- **Framework**: Spring Boot 3.x (Java 21+), Spring Web, Spring Security, Spring Data JPA, Bean Validation (`jakarta.validation`).
- **Database**: PostgreSQL with versioned schema migrations (Flyway or Liquibase).
- **Build Tool**: Maven or Gradle.

### Conventions
- **Authentication & Sessions**: Session-based authentication via Spring Security (`/login`, `/logout`). Unauthenticated `/api/**` requests must return `401 Unauthorized` (do not redirect XHR calls to `/login` HTML).
- **Authorization (RBAC)**:
  - `ROLE_ADMIN`: Full CRUD on students, users, departments, courses, enrollments, and profile linking.
  - `ROLE_TEACHER` (`STUDENT_READ`, `GRADE_WRITE`, `ATTENDANCE_WRITE`): Read directory, manage attendance and grades for assigned courses.
  - `ROLE_STUDENT`: Denied `403` on `/api/students`; allowed `GET /api/profile/student` for their own linked record.
- **Error Responses**: Return structured JSON errors (`{ "code": "...", "message": "...", "details": ... }`). Specifically, unlinked student accounts hitting `/api/profile/student` return `404` with `code: "PROFILE_NOT_LINKED"`.
- **DTOs & Validation**: Never expose JPA entities directly in controllers. Use Java `record` DTOs with `@Valid` annotations.

---

## 3. API Integration & Contract Skill

### Core Rules
- **Field Naming**: JSON payloads use `camelCase` (e.g., `rollNumber`, `firstName`, `department`).
- **Pagination**: List endpoints supporting growth should accept `page`, `size`, `sort`, and `q` (search query) and return consistent page metadata.
- **Idempotency & Concurrency**: Use optimistic locking (`@Version`) on mutable academic records (grades, enrollments) to prevent lost updates.

---

## 4. Testing & Quality Assurance Skill

- **Backend**:
  - `@WebMvcTest` for controller/security/status-code tests (`401`, `403`, `404`, `400`).
  - `@DataJpaTest` with Testcontainers (PostgreSQL) for repository & migration tests.
- **Frontend**:
  - Component tests covering all `DirectoryNotice` states (`loading`, `sign-in`, `forbidden`, `unlinked`, `error`, `directory`) and form validation.
  - End-to-end smoke test against running Spring Boot + Vite proxy.
