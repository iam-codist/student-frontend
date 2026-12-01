# Product Requirements Document (PRD) — Student Management System

## 1. Overview & Vision
The **Student Management System (SMS)** is a role-based web application that centralizes student records, academic profiles, course enrollments, attendance, and grading for educational institutions. Built with a **React + Vite** frontend and a **Spring Boot** backend, it provides fast, accessible workflows for administrators and faculty while giving students secure self-service access to their own academic profile.

---

## 2. Target Users & Personas

| Persona | Role / Authority | Primary Goals |
| :--- | :--- | :--- |
| **Administrator** | `ADMIN` | Onboard students, link user accounts to student records, manage departments & courses, oversee system access. |
| **Teacher / Faculty** | `TEACHER` (`STUDENT_READ`) | Browse/search the student directory, view student profiles, record attendance, and submit grades. |
| **Student** | `STUDENT` | View personal academic profile, roll number, department, enrolled courses, attendance summary, and grades. |

---

## 3. Functional Requirements

### 3.1 Authentication & Role-Based Access (MVP — Implemented Core)
- **FR-1.1**: Users authenticate via Spring Security session login (`/login`) and sign out via `/logout`.
- **FR-1.2**: Unauthenticated requests to protected APIs return `401`, prompting the user with a **Sign in** action.
- **FR-1.3**: Users with `STUDENT_READ` permission (Teachers/Admins) view the **Student Directory**.
- **FR-1.4**: Users without `STUDENT_READ` (Students) are routed to **My Academic Profile** (`/api/profile/student`).
- **FR-1.5**: Students whose user account is not yet linked to an academic record see a clear **"No academic profile linked"** notice (`PROFILE_NOT_LINKED`).

### 3.2 Student Directory & Record Management (Phase 1)
- **FR-2.1**: Display students in a responsive card/table directory showing `name`, `department`, `rollNumber`, and status.
- **FR-2.2**: Search students by name or roll number, and filter by department, graduation year, or enrollment status.
- **FR-2.3**: Admins can **Create**, **Edit**, and **Archive/Deactivate** student records with validation (unique `rollNumber` and email).
- **FR-2.4**: Admins can **Link / Unlink** a Spring Security user account to a student record.

### 3.3 Courses & Enrollments (Phase 2)
- **FR-3.1**: Admins can create and manage courses (`code`, `title`, `credits`, `department`, `semester`).
- **FR-3.2**: Admins/Teachers can enroll or drop students from courses with capacity and duplicate-enrollment checks.
- **FR-3.3**: Students can view their current and past course enrollments on their academic profile.

### 3.4 Attendance & Grading (Phase 3)
- **FR-4.1**: Teachers can mark daily/session attendance (`PRESENT`, `ABSENT`, `LATE`, `EXCUSED`) for enrolled students.
- **FR-4.2**: Teachers can enter and update course grades; the system calculates GPA/CGPA automatically.
- **FR-4.3**: Students can view their attendance percentage per course and download/print an unofficial grade summary.

---

## 4. Non-Functional Requirements

| Category | Requirement |
| :--- | :--- |
| **Security** | Session cookies (`HttpOnly`, `SameSite=Lax`), CSRF protection for state-changing requests, strict RBAC enforcement on every endpoint. |
| **Performance** | Directory initial load `< 500ms` for up to 1,000 students (server-side pagination for larger datasets). |
| **Accessibility** | WCAG 2.1 AA compliant: keyboard navigation, semantic HTML (`<dl>`, `<article>`, `role="alert"`), minimum 4.5:1 contrast. |
| **Responsiveness** | Full usability on mobile (`375px`), tablet (`768px`), and desktop (`1280px+`). |
| **Reliability** | Graceful degradation with clear retry states when the Spring Boot backend is unreachable. |

---

## 5. Release Roadmap

1. **MVP (Current Foundation)**: Session auth, role-aware routing (Directory vs. Personal Profile), resilient error/empty/unlinked states.
2. **V1.0 (Core Admin & Directory)**: Search/filter, pagination, Student CRUD, User-to-Student profile linking.
3. **V2.0 (Academic Operations)**: Departments, Courses, Enrollments, Attendance tracking, and Gradebook/GPA.

---

## 6. Success Metrics
- **Zero unauthorized data leaks**: 100% of student-role requests to `/api/students` return `403`.
- **Task efficiency**: Admin can create and link a new student record in under 30 seconds.
- **Frontend reliability**: Zero unhandled promise rejections across network/auth failure states.
