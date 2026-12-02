import { requestHeaders } from "./http.js";

export async function getStudents(signal) {
    const response = await fetch("/api/students", {
        signal,
        headers: requestHeaders,
    });

    if (response.status === 401) return { status: "sign-in" };
    if (response.status === 403) return { status: "forbidden" };
    if (!response.ok) throw new Error(`Student request failed (${response.status})`);

    const students = await response.json();
    if (!Array.isArray(students)) throw new Error("Expected a list of students");

    return { status: "ready", students };
}
