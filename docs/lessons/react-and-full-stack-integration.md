# React and Full-Stack Integration

[Course roadmap](README.md) · Previous: [Async JavaScript, callbacks, and Fetch](async-javascript-callbacks-and-fetch.md) · Next: [Student Portal capstone](student-portal-capstone.md)

Build a small staff directory in a fresh React project. It will first render sample data and then read your `student-lab` Spring Boot API.

## 1. Create and initialize the frontend

From the `fullstack-lab` parent folder, run:

~~~sh
npm create vite@latest student-ui-lab -- --template react
cd student-ui-lab
npm install
npm run dev
~~~

On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`. If the generator offers to install and start the app for you, you can select **No** and run the commands yourself. Open the URL Vite prints. Initialize Git with `git init` inside the project if Git is not already initialized. [Vite setup guide](https://vite.dev/guide/)

Open these files in your IDE:

| File | Purpose |
| --- | --- |
| `index.html` | Gives the browser an HTML document and the element where React mounts. |
| `src/main.jsx` | Starts React and renders `App` inside that element. |
| `src/App.jsx` | Defines the main view and its behavior. |
| `package.json` | Lists dependencies and commands, including `npm run dev`. |

Edit the starter heading in `src/App.jsx`, save, and watch it change in the browser.

## 2. Render a student card and a list

A **component** is a function that returns UI. **JSX** is the markup syntax React uses in JavaScript. **Props** are inputs supplied to a component by its parent.

Create `src/StudentCard.jsx`.

~~~jsx
export default function StudentCard({ student }) {
    return (
        <article>
            <h2>{student.name}</h2>
            <p>Department: {student.department}</p>
            <p>Roll number: {student.rollNumber}</p>
        </article>
    );
}
~~~

Replace `src/App.jsx` with this:

~~~jsx
import { useState } from "react";
import StudentCard from "./StudentCard.jsx";

const students = [
    { id: 101, name: "Arun", department: "CSE", rollNumber: "LAB101" },
    { id: 102, name: "Meera", department: "ECE", rollNumber: "LAB102" },
];

export default function App() {
    const [query, setQuery] = useState("");
    const visible = students.filter((student) =>
        student.name.toLowerCase().includes(query.trim().toLowerCase())
    );

    return (
        <main>
            <h1>Student directory</h1>
            <label>
                Search students
                <input value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            {visible.map((student) => <StudentCard key={student.id} student={student} />)}
        </main>
    );
}
~~~

**State** is data React remembers between renders. Typing updates `query` and renders the filtered list. `map()` makes one card per record, and the stable `key` identifies which record each card represents. Search for `me` and check that you see **Meera**. Add a third object with a unique ID and verify that it gets a card when you clear the search. [React coding guide](https://react.dev/learn)

### Where we use it

The portal maps records to reusable student cards and chooses dashboards by account role. The same directory component is rendered for both staff dashboards. [StudentDetails.jsx](../../src/components/common/StudentDetails.jsx) · [StudentDirectory.jsx](../../src/components/common/StudentDirectory.jsx) · [App.jsx](../../src/App.jsx)

## 3. Connect the API through Vite

A **proxy** forwards a browser request to another server. Vite receives the browser’s relative URL and forwards it to Spring Boot. The browser uses one origin for the UI, API, and Spring login.

Keep your scratch Spring Boot backend running at `http://localhost:8080` with the sample record from the CRUD lesson. In the frontend root, replace `vite.config.js` with:

~~~js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const backend = "http://localhost:8080";

export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            "/api": backend,
            "/login": backend,
            "/logout": backend,
            "/default-ui.css": backend,
        },
    },
});
~~~

Restart Vite after saving the config. [Vite server proxy](https://vite.dev/config/server-options.html#server-proxy)

Now replace `src/App.jsx` with the version below. An **effect** can start a request after React renders. The result goes into state, and the component uses that state to show loading, sign-in, error, or data.

~~~jsx
import { useEffect, useState } from "react";
import StudentCard from "./StudentCard.jsx";

async function getStudents(signal) {
    const response = await fetch("/api/students", {
        signal,
        headers: { "X-Requested-With": "XMLHttpRequest", Accept: "application/json" },
    });

    if (response.status === 401) return { status: "sign-in" };
    if (response.status === 403) return { status: "forbidden" };
    if (!response.ok) throw new Error("HTTP " + response.status);
    return { status: "ready", students: await response.json() };
}

export default function App() {
    const [view, setView] = useState({ status: "loading" });

    useEffect(() => {
        const controller = new AbortController();

        getStudents(controller.signal)
            .then((result) => {
                if (!controller.signal.aborted) setView(result);
            })
            .catch(() => {
                if (!controller.signal.aborted) setView({ status: "error" });
            });

        return () => controller.abort();
    }, []);

    return (
        <main>
            <h1>Student directory</h1>
            {view.status === "loading" && <p role="status">Loading students…</p>}
            {view.status === "sign-in" && <a href="/login">Sign in</a>}
            {view.status === "forbidden" && <p>Directory access is restricted.</p>}
            {view.status === "error" && <p role="alert">Could not load students.</p>}
            {view.status === "ready" && (
                <>
                    <a href="/logout">Sign out</a>
                    {view.students.length === 0 && <p>No students yet.</p>}
                    {view.students.map((student) => (
                        <StudentCard key={student.id} student={student} />
                    ))}
                </>
            )}
        </main>
    );
}
~~~

Open the Vite URL. Follow **Sign in** and use the scratch `lab_teacher` account from the security lesson. Spring’s login form sets the session cookie. If you land on a separate page after login, open the Vite root again on the same origin. Check **DevTools → Network** for `GET /api/students` returning **200** and match the response to a card.

### Where we use it

The finished frontend sets the backend proxy target to `8081` by default. It separates the API helper from the directory component and shares the directory across staff dashboards. [Portal Vite config](../../vite.config.js) · [Directory API](../../src/api/studentApi.js) · [Directory component](../../src/components/common/StudentDirectory.jsx)

**Checkpoint:** Sign out through Spring’s confirmation page and reload the Vite root. Identify the `401` in Network and the state that shows the sign-in link. Then restore sign-in and add the name filter from the local-data exercise to the API-backed list.
