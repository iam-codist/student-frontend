# Asynchronous JavaScript, Request Callbacks, and the Fetch API

[Course roadmap](README.md) · Previous: [JavaScript fundamentals and the DOM](javascript-fundamentals-and-dom.md) · Next: [React and full-stack integration](react-and-full-stack-integration.md)

By the end of this lesson, you should be able to explain what happens while a request is pending, handle a result with a callback, and fetch JSON from Spring Boot. The first three exercises run in CodePen. The project exercises use your local Student Portal with Spring Boot running. [Portal setup](../../README.md#run-the-portal)

## 1. Asynchronous JavaScript

### What it is

Some work takes time. A browser can wait for a timer or a server response while JavaScript continues to run other code and the page can still respond to clicks. This is asynchronous work. A **Promise** represents an operation that may complete later. It starts *pending*, then either *fulfills* with a result or *rejects* with an error.

### Try it in CodePen

Paste this into the JS panel. Predict the order before running it.

~~~js
console.log("1. Start loading students");

setTimeout(() => {
    console.log("3. The timer has finished");
}, 1000);

console.log("2. The page can still respond");
~~~

**Expected order:** 1 → 2 → 3. `setTimeout` schedules the function to run later and returns a timer ID immediately. The scheduled function is a callback.

To try the same wait with `await`, replace the JS above with this:

~~~js
function delay(milliseconds) {
    return new Promise((resolve) => {
        setTimeout(resolve, milliseconds);
    });
}

async function loadDemo() {
    console.log("1. Start loading students");
    await delay(1000);
    console.log("3. Students are ready");
}

loadDemo();
console.log("2. The page can still respond");
~~~

The order is still **1 → 2 → 3**. Here, `await` pauses the code inside `loadDemo` until the Promise completes. Code outside that function continues.

### Where we use it in the portal

Sign in as a teacher or administrator. Open **DevTools → Network**, choose a slower network setting, and refresh. Find the account request and then the directory request.

- The portal waits for `GET /api/profile/account` before selecting a dashboard. [App.jsx](../../src/App.jsx) · [accountApi.js](../../src/api/accountApi.js)
- The staff directory starts with `status: "loading"` and displays **Loading students…** while it waits. Its callback updates React state when the result is ready. [StudentDirectory.jsx](../../src/components/common/StudentDirectory.jsx)

**Practice:** Change the timer from `1000` to `3000`. Predict whether line 2 waits three seconds. Run it and explain why line 2 still appears before line 3.

## 2. Request callbacks

### What it is

A **callback** is a function you give to another piece of code so it can call that function at the right time. In a request, a callback can receive the returned data or an error. This example uses an *error-first callback*. Its first argument is an error or `null`, and its second argument is the result.

### Try it in CodePen

Paste this into the HTML panel. You can reuse it in the Fetch exercise.

~~~html
<button id="load" type="button">Load sample users</button>
<p id="status" role="status">Ready</p>
~~~

Paste this into the JS panel. The example reads public sample records. [JSONPlaceholder](https://jsonplaceholder.typicode.com/)

~~~js
const loadButton = document.getElementById("load");
const message = document.getElementById("status");
const url = "https://jsonplaceholder.typicode.com/users";

function requestUsers(url, onResult) {
    const request = new XMLHttpRequest();
    request.open("GET", url);
    request.responseType = "json";

    request.addEventListener("load", () => {
        if (request.status >= 200 && request.status < 300) {
            onResult(null, request.response);
        } else {
            onResult(new Error("HTTP " + request.status));
        }
    });

    request.addEventListener("error", () => {
        onResult(new Error("Network request failed"));
    });

    request.send();
}

loadButton.addEventListener("click", () => {
    message.textContent = "Loading…";
    loadButton.disabled = true;

    requestUsers(url, (error, users) => {
        loadButton.disabled = false;
        message.textContent = error
            ? error.message
            : "Loaded " + users.length + " users.";
    });
});
~~~

**Expected result:** The page shows a loading message and then a user count. The browser runs the `load` listener when an HTTP response arrives. The listener checks the status and calls `onResult`. A network failure fires the `error` listener.

### Where we use it in the portal

The directory uses Promise callbacks. Find `getStudents(controller.signal).then(...).catch(...)`. The function passed to `.then()` gets the resolved view, which can include a student list or a sign-in state. The function passed to `.catch()` handles a rejected Promise. Both check `!controller.signal.aborted` before updating the view, so a cancelled request cannot overwrite the screen. [StudentDirectory.jsx](../../src/components/common/StudentDirectory.jsx)

**Practice:** Replace `/users` in the URL with `/request-callback-demo-missing`. Predict the listener and the message. In Network, confirm **404**. The `load` listener receives that response and passes an error to the callback.

## 3. Fetch API

### What it is

`fetch()` is a browser API for making HTTP requests. A **GET** reads data. A **POST** sends data for processing and commonly creates a record. A Fetch request has two steps when the body is JSON. First you await `fetch()` to get the HTTP response and inspect its status. Then you await `response.json()` to read and parse the body.

Fetch can fulfill with an HTTP error status, including `404`. Check `response.ok` before using the data. A network failure rejects the Promise. [Fetch Standard](https://fetch.spec.whatwg.org/)

### Try it in CodePen

Keep the HTML from the callback exercise. Replace the JS panel with this version.

~~~js
const loadButton = document.getElementById("load");
const message = document.getElementById("status");
const url = "https://jsonplaceholder.typicode.com/users";

loadButton.addEventListener("click", async () => {
    message.textContent = "Loading…";
    loadButton.disabled = true;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Request failed: HTTP " + response.status);
        }

        const users = await response.json();
        message.textContent = "Loaded " + users.length + " users.";
    } catch (error) {
        message.textContent = error.message;
    } finally {
        loadButton.disabled = false;
    }
});
~~~

**Expected result:** The page displays a user count on success and an error message for a missing endpoint. `finally` runs in both cases and enables the button again.

### Where we use it in the portal

1. Sign in as a teacher or admin, refresh, and select **GET /api/students** in the Network panel. The browser requests the relative path through Vite, which forwards it to Spring Boot. [Vite proxy](../../vite.config.js)
2. In `getStudents`, find the status checks for `401` and `403`, then find `await response.json()`. A `401` gives the sign-in state. A `403` gives the forbidden state. A successful list is returned in the ready state. [studentApi.js](../../src/api/studentApi.js)
3. Match one JSON record’s `name`, `department`, and `rollNumber` to a card. The directory stores the result in React state and maps the records to `StudentDetails` components. [StudentDirectory.jsx](../../src/components/common/StudentDirectory.jsx) · [StudentDetails.jsx](../../src/components/common/StudentDetails.jsx)
4. For a write example, trace the student’s **Request profile link** form. The API helper retrieves a CSRF token, sends `POST /api/profile/link-requests` with the roll number, and returns the result so the form can display its pending status. [ProfileLinkRequest.jsx](../../src/components/student/ProfileLinkRequest.jsx) · [linkRequestApi.js](../../src/api/linkRequestApi.js)

**Practice:** Use the missing endpoint from section 2. Find the HTTP status in Network, point to the line that throws, and explain why the button becomes clickable again.

## 4. Optional library exercise — Axios

### What it is

Axios is a Promise-based HTTP client. You can use it with `async` and `await`. It exposes the parsed JSON response as `response.data`, and by default rejects when the server returns a status outside the 2xx range. For an HTTP error, read `error.response?.status`. [Axios getting started](https://axios.rest/pages/getting-started/first-steps) · [Axios error handling](https://axios.rest/pages/advanced/error-handling)

### Compare it with our project

The portal’s HTTP calls use Fetch. In a scratch copy of the frontend, run `npm install axios`. Create `src/axiosDemo.js` for the same GET request used by `getStudents`. [Existing Fetch version](../../src/api/studentApi.js)

~~~js
import axios from "axios";

export async function loadStudentsWithAxios() {
    const response = await axios.get("/api/students", {
        headers: { "X-Requested-With": "XMLHttpRequest" },
    });

    return response.data;
}
~~~

Start the scratch copy with Vite and sign in as teacher or admin. In its browser console, run:

~~~js
const { loadStudentsWithAxios } = await import("/src/axiosDemo.js");

try {
    const students = await loadStudentsWithAxios();
    console.log("Loaded " + students.length + " students.");
} catch (error) {
    console.error(error.response?.status ?? error.message);
}
~~~

**Check your work:** Compare the count with the directory and point to the line that reads the JSON in each version.

## Quick review

- What code can continue while an async function is waiting at `await`?
- Who calls the result callback in the XHR example?
- What does the first `await` in the Fetch example give you, and what does the second give you?
- Which file turns the directory’s returned JSON into visible student cards?
