# Student Directory

## Running the classroom demo

1. Start the Spring Boot `demo` project on port `8081` with its PostgreSQL migrations applied.
2. In this frontend project, use Node 24 and run `npm ci` followed by `npm run dev`.
3. Open the URL printed by Vite and select **Sign in**. A teacher or administrator with `STUDENT_READ` sees the directory. A student with a linked academic record sees their own profile.

The browser calls the relative URL `/api/students`. Vite forwards `/api`, `/login`, `/logout`, and Spring Security's `/default-ui.css` to Spring Boot in development, keeping the session cookie on the frontend origin. If the local Spring Boot server uses a different port, set `SPRING_BOOT_ORIGIN` in the shell before starting Vite. For deployment, route those same paths to Spring Boot on the frontend's HTTPS origin.

In DevTools, open **Network**, reload, and inspect the response from `/api/students`. An unauthenticated call returns `401`. A student account receives `403` on the directory request and the app then requests `/api/profile/student`. The cards display the `name`, `department`, and `rollNumber` fields from Spring Boot's response.

## React + Vite setup

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
