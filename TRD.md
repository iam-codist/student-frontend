# Technical Requirements Document (TRD) — Student Management System

## 1. System Architecture

The application uses a **same-origin BFF/proxy pattern** in development and production so Spring Security session cookies remain on the frontend origin without cross-origin cookie issues.

```
+-------------------+       HTTPS / Same-Origin        +-------------------------+
|   React 19 +      |  ----------------------------->  |  Vite Dev Proxy (Dev)   |
|   Vite 8 +        |   /api, /login, /logout          |  or Nginx / Gateway     |
|   Tailwind CSS v4 |  <-----------------------------  |  (Prod)                 |
+-------------------+       JSON + Session Cookie      +------------+------------+
                                                                    |
                                                                    v
                                                       +-------------------------+
                                                       |  Spring Boot 3.x (8081) |
                                                       |  Spring Security + JPA  |
                                                       +------------+------------+
                                                                    |
                                                                    v
                                                       +-------------------------+
                                                       |  PostgreSQL + Flyway    |
                                                       +-------------------------+
```

---

## 2. Technology Stack

### 2.1 Frontend (`student-frontend`)
- **Runtime**: Node 24
- **UI**: React `^19.3.1`, React DOM `^19.3.1`
- **Build**: Vite `^8.4.0`, `@vitejs/plugin-react` `^6.3.0`
- **Styling**: Tailwind CSS `^4.3.5` (`@tailwindcss/vite`)
- **Proxy Configuration** (`vite.config.js`):
  - Forwards `/api`, `/login`, `/logout`, and `/default-ui.css` to `process.env.SPRING_BOOT_ORIGIN || 'http://localhost:8081'`.

### 2.2 Backend (Spring Boot)
- **Language / Framework**: Java 21+, Spring Boot 3.x
- **Modules**: `spring-boot-starter-web`, `spring-boot-starter-security`, `spring-boot-starter-data-jpa`, `spring-boot-starter-validation`
- **Database**: PostgreSQL 16+ with Flyway migrations (`src/main/resources/db/migration`)

---

## 3. Database Schema (PostgreSQL)

### Core Tables

```sql
-- Users & Auth
CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    username      VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    enabled       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_authorities (
    user_id   BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    authority VARCHAR(64) NOT NULL,
    PRIMARY KEY (user_id, authority)
);

-- Departments
CREATE TABLE departments (
    id   BIGSERIAL PRIMARY KEY,
    code VARCHAR(16) UNIQUE NOT NULL,
    name VARCHAR(120) NOT NULL
);

-- Students
CREATE TABLE students (
    id            BIGSERIAL PRIMARY KEY,
    user_id       BIGINT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
    name          VARCHAR(150) NOT NULL,
    roll_number   VARCHAR(40) UNIQUE NOT NULL,
    department_id BIGINT NOT NULL REFERENCES departments(id),
    email         VARCHAR(180) UNIQUE,
    status        VARCHAR(24) NOT NULL DEFAULT 'ACTIVE',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Courses & Enrollments (Phase 2)
CREATE TABLE courses (
    id            BIGSERIAL PRIMARY KEY,
    code          VARCHAR(20) UNIQUE NOT NULL,
    title         VARCHAR(150) NOT NULL,
    credits       SMALLINT NOT NULL CHECK (credits > 0),
    department_id BIGINT NOT NULL REFERENCES departments(id)
);

CREATE TABLE enrollments (
    id          BIGSERIAL PRIMARY KEY,
    student_id  BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    course_id   BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    semester    VARCHAR(24) NOT NULL,
    grade       VARCHAR(4),
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (student_id, course_id, semester)
);
```

---

## 4. REST API Contract

### 4.1 Authentication & Profile Resolution
| Method | Endpoint | Auth / Permission | Response |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/students` | Authenticated + `STUDENT_READ` | `200 OK` JSON array (or paged object in V1) of `{ id, name, department, rollNumber }`. Returns `401` if unauthenticated, `403` if missing `STUDENT_READ`. |
| `GET` | `/api/profile/student` | Authenticated (`ROLE_STUDENT` or any linked user) | `200 OK` `{ id, name, department, rollNumber }`. Returns `404` `{ "code": "PROFILE_NOT_LINKED" }` if `user_id` has no linked student. |

### 4.2 Student CRUD (V1.0)
| Method | Endpoint | Permission | Request / Response |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/students` | `STUDENT_WRITE` | Body: `{ name, rollNumber, departmentId, email }`. Returns `201 Created`. |
| `PUT` | `/api/students/{id}` | `STUDENT_WRITE` | Body: `{ name, rollNumber, departmentId, email, status }`. Returns `200 OK`. |
| `DELETE` | `/api/students/{id}` | `ADMIN` | Soft-archives or deletes student. Returns `204 No Content`. |
| `PUT` | `/api/students/{id}/link-user` | `ADMIN` | Body: `{ userId }`. Links a `users` row to a `students` row. |

### 4.3 Standard Error Payload
```json
{
  "code": "VALIDATION_ERROR",
  "message": "Roll number already exists",
  "timestamp": "2026-12-01T10:00:00Z"
}
```

---

## 5. Security Requirements

1. **XHR Detection**: Frontend sends `"X-Requested-With": "XMLHttpRequest"`. Spring Security's `AuthenticationEntryPoint` must return `401` (not `302` redirect) for `/api/**` requests.
2. **CSRF**: For `POST`/`PUT`/`DELETE` from React, enable Spring Security's `CookieCsrfTokenRepository.withHttpOnlyFalse()` and send `X-XSRF-TOKEN` from the frontend.
3. **Password Storage**: `BCryptPasswordEncoder` (strength >= 10).
4. **Input Validation**: Validate all DTOs with `@NotBlank`, `@Size`, `@Email`, and return `400 Bad Request` on violations.

---

## 6. Deployment & Environment

- **Development**:
  1. PostgreSQL running locally + Flyway migrations applied.
  2. Spring Boot running on `:8081`.
  3. Frontend `npm ci && npm run dev` (or `SPRING_BOOT_ORIGIN=http://localhost:8082 npm run dev`).
- **Production**:
  - Build static assets via `npm run build` (`dist/`).
  - Serve `dist/` behind Nginx or Spring Boot static resources, routing `/api/*`, `/login`, `/logout` to the Spring Boot service over HTTPS.
