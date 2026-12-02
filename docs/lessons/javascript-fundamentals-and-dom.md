# JavaScript Fundamentals, Functions, and the DOM

[Course roadmap](README.md) · Previous: [Security and exceptions](spring-security-and-exception-handling.md) · Next: [Async JavaScript, callbacks, and Fetch](async-javascript-callbacks-and-fetch.md)

Use a new CodePen for these exercises. Put markup in its **HTML** panel and scripts in its **JS** panel. The browser’s console shows `console.log` output. [Open CodePen](https://codepen.io/pen/)

## 1. Values, variables, and scope

A **string** holds text, a **number** represents a numeric value, and a **boolean** is `true` or `false`. An **object** groups named values. An **array** stores a sequence. Use `const` for a binding you intend to keep and `let` for one you plan to reassign.

~~~js
const student = { name: "Arun", age: 20, enrolled: false };
let completedExercises = 0;

console.log(typeof student.name, typeof student.age, typeof student.enrolled);

if (student.age >= 18) {
    const label = "Adult student";
    console.log(label);
    completedExercises += 1;
}

console.log(completedExercises);
console.log(20 + 1, "20" + 1);
~~~

Expect `string number boolean`, `Adult student`, `1`, and then `21` with the string `"201"`. **Scope** controls where a binding is accessible. Here `label` belongs to the `if` block, and `completedExercises` belongs to the outer scope.

**Practice:** Try reading `label` after the closing brace. Explain the resulting `ReferenceError` and remove the extra line.

### Where we use it

The portal works with a student object, an array of records, and local variables inside React components and their event handlers. A student’s roll number is a string because values such as `CSE001` are identifiers. [Directory](../../src/components/common/StudentDirectory.jsx) · [Student card](../../src/components/common/StudentDetails.jsx)

## 2. Functions

A function names a reusable operation. A **parameter** is a name in the function definition. An **argument** is the value you pass when you call it. A **return value** is the result that goes back to the caller.

~~~js
function getEnrollmentLabel(enrolled) {
    if (enrolled) {
        return "Enrolled";
    }

    return "Not enrolled";
}

console.log(getEnrollmentLabel(true));
console.log(getEnrollmentLabel(false));
~~~

You should see `Enrolled` and `Not enrolled`. Then create `getAgeNextYear(age)` and check that `getAgeNextYear(20)` returns `21`.

### Where we use it

`StudentDetails({ student })` takes a student as a prop and returns JSX. The link request form’s `submit(event)` is a function that reads form data, sends the request, and updates state. [StudentDetails.jsx](../../src/components/common/StudentDetails.jsx) · [ProfileLinkRequest.jsx](../../src/components/student/ProfileLinkRequest.jsx)

## 3. DOM and events

The **DOM** is the browser’s tree of page elements. JavaScript can select an element, read its properties, or change its text. An **event** tells JavaScript something happened. A **listener** is the function that responds to it.

**HTML panel**

~~~html
<form id="student-search">
    <label for="query">Student name</label>
    <input id="query" type="search">
    <button type="submit">Search</button>
    <button id="clear" type="button">Clear</button>
</form>
<p id="preview"></p>
<p id="result" role="status"></p>
~~~

**CSS panel**

HTML defines the form and its controls. CSS selectors choose which elements to style. Here `#student-search` selects the form by ID, and `button` selects both buttons.

~~~css
body {
    font-family: system-ui, sans-serif;
    padding: 1rem;
}

#student-search {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
}

button {
    padding: 0.4rem 0.75rem;
}
~~~

**JS panel**

~~~js
const names = ["Arun", "Meera", "Ananya"];
const form = document.getElementById("student-search");
const query = document.getElementById("query");
const preview = document.getElementById("preview");
const result = document.getElementById("result");
const clear = document.getElementById("clear");

query.addEventListener("input", (event) => {
    preview.textContent = "Typing: " + event.target.value;
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const search = query.value.trim().toLowerCase();
    const matches = names.filter((name) => name.toLowerCase().includes(search));
    result.textContent = matches.join(", ") || "No matches";
});

clear.addEventListener("click", () => {
    form.reset();
    preview.textContent = "";
    result.textContent = "";
    query.focus();
});
~~~

Type `an` and press **Enter**. You should see `Ananya`. Click **Clear** to reset the field and output. The `input` event tracks typing, `submit` handles the form, and `click` handles the Clear button. `event.preventDefault()` stops the default page submission so the example can display its result on the same page.

### Where we use it

The React profile form handles typing with `onChange` and handles the form with `onSubmit`. The admin dashboard uses `onClick` for its **Link requests** button. Inspect the form in DevTools to see the actual elements React renders. [Student request form](../../src/components/student/ProfileLinkRequest.jsx) · [Admin dashboard](../../src/pages/admin/AdminDashboard.jsx)

**Checkpoint:** Add another sample name and prove the search finds it. Then point to the line that selects an element, the line that registers an event listener, and the line that changes the DOM.
