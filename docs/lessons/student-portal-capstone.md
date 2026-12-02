# Student Portal Capstone

[Course roadmap](README.md) · Previous: [React and full-stack integration](react-and-full-stack-integration.md)

Run the complete classroom repositories and follow a student record from PostgreSQL through Spring Boot into React. Use a new folder for this exercise so your scratch apps are easy to revisit. Stop the scratch servers first if they occupy your class ports.

## 1. Clone both repositories

In a new workspace folder, run:

~~~sh
git clone https://github.com/iam-codist/demo.git
git clone https://github.com/iam-codist/student-frontend.git
~~~

A clone contains the code, branches, and Git history. Open each folder in your IDE or a separate terminal. The backend root contains `pom.xml`, and the frontend root contains `package.json`. [Frontend README](../../README.md) · [Backend README](https://github.com/iam-codist/demo)

## 2. Set up the real database and backend

Reuse the PostgreSQL `student_app` role you created in the JPA lesson. Create a separate database `student_management` with that role as owner. Follow the same platform commands from the [JPA lesson](spring-data-jpa-hibernate-and-crud.md#1-create-a-scratch-database), substituting `student_management` for `student_lab` in `createdb`. On a machine that already has the classroom database, use the existing database and its credentials.

From the cloned `demo` folder:

1. Copy `.env.example` to `.env`. Use `cp .env.example .env` on macOS/Linux or `Copy-Item .env.example .env` in PowerShell. Keep `SERVER_PORT=8081` and set `DB_PASSWORD` to your local PostgreSQL application user password.
2. For a fresh local classroom database that needs its first admin, set `CLASSROOM_ADMIN_SEED_ENABLED=true` and provide a password of your choice in `CLASSROOM_ADMIN_PASSWORD`. The sample username and email are in `.env.example`. If an admin already exists, use it to sign in. [Admin bootstrap](https://github.com/iam-codist/demo/blob/main/docs/security-lab.md#sign-in-and-create-the-first-administrator)
3. Apply the schema, then start Spring Boot.

~~~sh
psql -X -h localhost -U student_app -d student_management -f db/migrate.sql
./mvnw spring-boot:run
~~~

On Windows, replace the last command with `.\mvnw.cmd spring-boot:run`. Check [the backend CSRF route](http://localhost:8081/api/auth/csrf) for **200** and JSON keys `headerName`, `parameterName`, and `token`. [Backend setup and migrations](https://github.com/iam-codist/demo/blob/main/docs/security-lab.md#running-the-lesson)

## 3. Run the frontend

Open another terminal in `student-frontend` and run:

~~~sh
npm ci
npm run dev
~~~

Open the URL Vite prints. Check `/api/auth/csrf` on that origin as well. Then sign in through the frontend with your classroom admin account. The login form goes through the Vite proxy, and the browser sends the session cookie on subsequent requests. [Portal setup](../../README.md#run-the-portal)

## 4. Complete one student and admin workflow

### Create one academic record

Use Postman against `http://localhost:8081` or a local API client:

1. Use the classroom admin’s **Basic Auth** credentials.
2. Send `GET /api/auth/csrf`. Keep the session cookie in the client and copy the returned `token` into the header named by `headerName`.
3. Send `POST /api/students` with the admin credentials, CSRF header, and JSON. Use an unused ID and roll number.

~~~json
{"id":301,"name":"Demo Student","department":"CSE","rollNumber":"CAP301"}
~~~

Expect **201 Created**. Refresh the admin’s directory and find the record. See the backend guide for a curl alternative. [CSRF and API requests](https://github.com/iam-codist/demo/blob/main/docs/security-lab.md)

### Register a student login and request the link

1. In your API client, send public `POST /api/auth/register` with JSON containing a unique `username`, `email`, and `password`. Create this as a separate local demo login. The account starts with `STUDENT`. Expect **201**.
2. In the frontend, sign out as admin and sign in as that student. Under **My academic profile**, submit the roll number you created. Check for **awaiting admin review**.
3. Sign in as admin again. Open **Admin Dashboard → Link requests**. Verify the account and academic record, then select **Approve and link**.
4. Sign in as the student again or use **Check again** in the student’s browser session. Verify that the profile shows the approved name, department, and roll number.

The academic record and the authentication account have separate IDs. The admin approval establishes the relationship. [Backend ownership lab](https://github.com/iam-codist/demo/blob/main/docs/student-profile-ownership.mdx) · [Student request form](../../src/components/student/ProfileLinkRequest.jsx) · [Admin review queue](../../src/components/admin/LinkRequestQueue.jsx)

### Try the teacher role

Using the admin’s auth and CSRF token, send `POST /api/users` with a new username, email, and password. Copy the returned account ID, then send `PUT /api/users/{id}/roles` with `{"roles":["TEACHER"]}`. Sign in as that teacher and verify that the teacher dashboard displays the directory. [Role assignment guide](https://github.com/iam-codist/demo/blob/main/docs/security-lab.md)

## 5. Verify and save your work

| Check | Expected result |
| --- | --- |
| `GET /api/students` as staff | **200** and a JSON list. |
| `GET /api/students` as an ordinary student | **403**. The student portal instead renders their own academic profile. |
| `GET /api/profile/account` after sign-out | **401**. |
| Student link request before approval | Pending. |
| Student view after approval | The requested record’s fields appear. |
| Spring Boot logs `Schema validation: missing table` | Apply the current migrations from the backend root and restart. |

Run `./mvnw test` in the backend (or `.\mvnw.cmd test` on Windows) and `npm run lint` and `npm run build` in the frontend. Review your changes with `git status` and `git diff`. On your own branch, stage only the intended files and review `git diff --cached` before committing. Avoid staging `.env`, passwords, tokens, build output, and `node_modules`.

**Final exercise:** Trace one request out loud from the React click or page load through the Vite proxy, Spring Security, the controller, service and repository, then back to React’s state and the DOM.
