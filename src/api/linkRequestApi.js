import { requestHeaders, responseJson } from "./http.js";

async function writeJson(path, method, body) {
    const csrf = await fetch("/api/auth/csrf", { headers: requestHeaders, cache: "no-store" }).then(responseJson);
    const response = await fetch(path, {
        method,
        headers: { ...requestHeaders, "Content-Type": "application/json", [csrf.headerName]: csrf.token },
        body: JSON.stringify(body),
    });
    return responseJson(response);
}

export function requestProfileLink(rollNumber) {
    return writeJson("/api/profile/link-requests", "POST", { rollNumber });
}

export async function getLinkReviewQueue(signal) {
    const [requests, records] = await Promise.all([
        fetch("/api/admin/student-link-requests", { signal, headers: requestHeaders, cache: "no-store" }).then(responseJson),
        fetch("/api/admin/students/unlinked", { signal, headers: requestHeaders, cache: "no-store" }).then(responseJson),
    ]);
    return { requests, records };
}

export function reviewProfileLink(requestId, decision, studentId) {
    return writeJson(`/api/admin/student-link-requests/${requestId}/${decision}`, "PUT", { studentId });
}
