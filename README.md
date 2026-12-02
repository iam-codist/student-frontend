# Student Portal

This React project uses one entry point and three small dashboards. Spring Security provides sign-in and sign-out. Spring Boot checks the permissions for every API request.

| Role | Dashboard |
| --- | --- |
| Admin | Student directory and academic profile link requests awaiting review. |
| Teacher | Student directory. |
| Student | Own academic profile, or a form to request a link by roll number. |

## Classroom materials

Start [Full-Stack Development with Spring Boot and React](docs/lessons/README.md) for Windows, macOS, and Linux setup, a guided build from scratch, and a hands-on capstone using both course repositories.

## Run the portal

1. Start the Spring Boot `demo` project on port `8081` with its PostgreSQL migrations applied. For setup and account creation, see `docs/security-lab.md` in the backend project.
2. From this frontend folder, run the following with Node.js 24.

   ```sh
   npm ci
   npm run dev
   ```

3. Open the URL printed by Vite. Sign in with an account for the role you want to demonstrate.

Vite forwards `/api`, `/login`, `/logout`, and `/default-ui.css` to Spring Boot on the same browser origin. If Spring Boot runs on another port, start Vite with `SPRING_BOOT_ORIGIN=http://localhost:8080 npm run dev`, substituting your port.

## Where each piece lives

```text
src/
├── main.jsx                     Mounts React
├── App.jsx                      Loads the session and chooses a page
├── pages/
│   ├── common/SignInPage.jsx     Shared sign-in entry
│   ├── admin/AdminDashboard.jsx
│   ├── teacher/TeacherDashboard.jsx
│   └── student/StudentDashboard.jsx
├── components/
│   ├── common/                  PageLayout, StudentDirectory, StudentDetails
│   ├── admin/                   LinkRequestQueue
│   └── student/                 ProfileLinkRequest
├── api/                         Account, directory, and link request calls
└── index.css                    Shared styles
```

Start with a dashboard in `pages`. A dashboard puts together components and supplies the page title. A component displays one part of the page, such as a student card or a request form. Put code used by multiple roles in `components/common`. Add a teacher-specific component under `components/teacher` when the teacher gets its first dedicated workflow.

### Follow a request

1. `App.jsx` calls `api/accountApi.js` to read `GET /api/profile/account`.
2. For staff with multiple roles, the Admin Dashboard takes priority over the Teacher Dashboard. A student with no directory access gets the Student Dashboard, even if they also have a staff role. The pages share the same URL.
3. The staff dashboards both render `StudentDirectory`, which loads `GET /api/students` through `api/studentApi.js`. The Student Dashboard uses the academic profile from the account response and renders its own link-request form when needed.
4. The student form and admin review queue use `api/linkRequestApi.js`. It fetches a CSRF token before submitting a change to Spring Boot.

## Teach it one step at a time

| Lesson | Classroom exercise | Done when |
| --- | --- | --- |
| 1. JSX | In a scratch copy of `App.jsx`, render a heading and one student's fields in JSX. | Editing a field updates the page. |
| 2. Components and props | Pass the sample object below to `StudentDetails`. | A student card renders with Vite alone. |
| 3. Lists and keys | Map two sample students to cards, using `student.id` as each key. | Adding a student adds a card. |
| 4. Fetch and state | Trace `StudentDirectory.jsx` and `api/studentApi.js`. | You can match the cards to the JSON from `GET /api/students` in the Network tab. |
| 5. Layout and roles | Open `TeacherDashboard.jsx` first, then trace the page choice in `App.jsx`. Sign in with different roles. | You can explain how the same layout and directory appear on different dashboards, and why the API can still return `401` or `403`. |
| 6. Forms and CSRF | Follow the student's link request into the admin queue. | You can explain how the form sends a roll number and how Spring Boot handles the review. |

This scratch version of `App.jsx` works for lesson 2 without Spring Boot. Keep a copy of the project's `App.jsx` to bring back for lesson 4.

```jsx
import StudentDetails from "./components/common/StudentDetails.jsx";

export default function App() {
    const student = {
        id: 101,
        name: "Anya",
        department: "CSE",
        rollNumber: "CSE001",
    };

    return (
        <main className="page">
            <h1>Student Portal</h1>
            <h2>Academic profile</h2>
            <StudentDetails student={student} />
        </main>
    );
}
```

## Add the next features in order

1. **Search.** Add a controlled name input in `StudentDirectory.jsx`. Use `filter` to narrow the list. Add the department filter after name search works.
2. **Create a student.** Teach the form under the Teacher Dashboard first and send `POST /api/students` through `api/studentApi.js`. Follow the CSRF example from the link request flow. Share the form when a second dashboard needs it.
3. **Edit, then delete.** Reuse the form for `PUT /api/students/{id}`. Add a separate admin action for `DELETE /api/students/{id}`. Test each with an account that has permission for the operation.
4. **Manage accounts and roles.** Add one admin page section at a time. Keep it under the admin folders until another role has a use for it.

The earlier full frontend and its design documents are on the local branch `codex/student-frontend-advanced`. To open it alongside the classroom version, run this from the frontend repository.

```sh
git worktree add ../student-frontend-advanced codex/student-frontend-advanced
```
