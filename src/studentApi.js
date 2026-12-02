const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export class ApiError extends Error {
    constructor(message, status, code = null) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
    }
}

async function parseErrorMessage(response) {
    const contentType = response.headers.get("content-type") || "";
    try {
        if (contentType.includes("application/json") || contentType.includes("application/problem+json")) {
            const payload = await response.json();
            return {
                message: payload.detail || payload.message || payload.title || `Request failed (${response.status})`,
                code: payload.code || null,
            };
        }
        const text = (await response.text()).trim();
        return { message: text || `Request failed (${response.status})`, code: null };
    } catch {
        return { message: `Request failed (${response.status})`, code: null };
    }
}

export async function fetchCsrf(signal) {
    const response = await fetch("/api/auth/csrf", {
        signal,
        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
        headers: {
            Accept: "application/json",
            "X-Requested-With": "XMLHttpRequest",
        },
    });
    if (!response.ok) {
        throw new ApiError("Unable to initialize security token", response.status);
    }
    return response.json();
}

async function request(path, { method = "GET", body, signal, headers = {} } = {}) {
    const upperMethod = method.toUpperCase();
    const requestHeaders = {
        Accept: "application/json",
        "X-Requested-With": "XMLHttpRequest",
        ...headers,
    };

    if (MUTATING_METHODS.has(upperMethod)) {
        const csrf = await fetchCsrf(signal);
        requestHeaders[csrf.headerName] = csrf.token;
    }

    let serializedBody = body;
    if (body !== undefined && typeof body !== "string" && !(body instanceof URLSearchParams)) {
        requestHeaders["Content-Type"] = "application/json";
        serializedBody = JSON.stringify(body);
    }

    return fetch(path, {
        method: upperMethod,
        signal,
        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
        headers: requestHeaders,
        body: serializedBody,
    });
}

async function requestJson(path, options) {
    const response = await request(path, options);
    if (!response.ok) {
        const { message, code } = await parseErrorMessage(response);
        throw new ApiError(message, response.status, code);
    }
    if (response.status === 204) {
        return null;
    }
    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

export async function loginWithCredentials(username, password) {
    const csrf = await fetchCsrf();
    const form = new URLSearchParams({
        username: username.trim(),
        password,
        [csrf.parameterName]: csrf.token,
    });

    const response = await fetch("/login", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        redirect: "follow",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form,
    });

    if (response.url && response.url.includes("error")) {
        throw new ApiError("Invalid username or password, or your account is disabled.", 401, "INVALID_CREDENTIALS");
    }

    const account = await fetchCurrentAccount();
    if (!account) {
        throw new ApiError("Sign in failed. Please check your credentials and try again.", 401, "INVALID_CREDENTIALS");
    }
    return account;
}

export async function registerAccount({ username, email, password }) {
    return requestJson("/api/auth/register", {
        method: "POST",
        body: { username: username.trim(), email: email.trim(), password },
    });
}

export async function logoutSession() {
    const csrf = await fetchCsrf();
    const form = new URLSearchParams({
        [csrf.parameterName]: csrf.token,
    });

    const response = await fetch("/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        redirect: "follow",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form,
    });

    if (await fetchCurrentAccount()) {
        throw new ApiError("The server did not end your session. Please try signing out again.", response.status);
    }
}

export async function fetchCurrentAccount(signal) {
    const response = await request("/api/profile/account", { signal });
    if (response.status === 401) {
        return null;
    }
    if (!response.ok) {
        const { message, code } = await parseErrorMessage(response);
        throw new ApiError(message, response.status, code);
    }
    return response.json();
}

export async function loadStudentView(signal) {
    const account = await fetchCurrentAccount(signal);
    if (!account) {
        return { kind: "sign-in", account: null, students: [] };
    }

    if (account.canReadDirectory === false && "academicProfile" in account) {
        if (account.academicProfile) {
            return { kind: "profile", account, students: [account.academicProfile] };
        }
        const student = account.roles?.includes("STUDENT") || account.role === "STUDENT";
        return { kind: student ? "unlinked" : "forbidden", account, students: [] };
    }

    const directory = await request("/api/students", { signal });
    if (directory.ok) {
        const students = await directory.json();
        if (!Array.isArray(students)) {
            throw new Error("Unexpected student directory response");
        }
        return { kind: "directory", account, students };
    }

    if (directory.status === 401) {
        return { kind: "sign-in", account: null, students: [] };
    }

    if (directory.status !== 403) {
        throw new ApiError(`Student directory request failed (${directory.status})`, directory.status);
    }

    const profile = await request("/api/profile/student", { signal });
    if (profile.ok) {
        return { kind: "profile", account, students: [await profile.json()] };
    }
    if (profile.status === 401) {
        return { kind: "sign-in", account: null, students: [] };
    }
    if (profile.status === 403) {
        return { kind: "forbidden", account, students: [] };
    }
    if (profile.status === 404) {
        const { code } = await parseErrorMessage(profile);
        if (code === "PROFILE_NOT_LINKED") {
            return { kind: "unlinked", account, students: [] };
        }
    }
    throw new ApiError(`Student profile request failed (${profile.status})`, profile.status);
}

// Student CRUD
export function createStudent(student) {
    return requestJson("/api/students", { method: "POST", body: student });
}

export function updateStudent(id, student) {
    return requestJson(`/api/students/${id}`, { method: "PUT", body: student });
}

export function deleteStudent(id) {
    return requestJson(`/api/students/${id}`, { method: "DELETE" });
}

// Admin: Users, Roles, Onboarding & Offboarding
export function fetchUsers(signal) {
    return requestJson("/api/users", { signal });
}

export function createUser({ username, email, password }) {
    return requestJson("/api/users", {
        method: "POST",
        body: { username: username.trim(), email: email.trim(), password },
    });
}

export function setUserEnabled(id, enabled) {
    return requestJson(`/api/users/${id}/enabled`, {
        method: "PUT",
        body: { enabled },
    });
}

export function assignUserRoles(id, roles) {
    return requestJson(`/api/users/${id}/roles`, {
        method: "PUT",
        body: { roles },
    });
}

export function fetchRoles(signal) {
    return requestJson("/api/roles", { signal });
}

export function fetchUnlinkedStudents(signal) {
    return requestJson("/api/admin/students/unlinked", { signal });
}

export function fetchUnlinkedUsers(signal) {
    return requestJson("/api/admin/users/unlinked", { signal });
}

export function submitStudentLinkRequest(rollNumber) {
    return requestJson("/api/profile/link-requests", { method: "POST", body: { rollNumber } });
}

export function fetchStudentLinkRequests(signal) {
    return requestJson("/api/admin/student-link-requests", { signal });
}

export function approveStudentLinkRequest(id, studentId) {
    return requestJson(`/api/admin/student-link-requests/${id}/approve`, { method: "PUT", body: { studentId } });
}

export function rejectStudentLinkRequest(id) {
    return requestJson(`/api/admin/student-link-requests/${id}/reject`, { method: "PUT" });
}

export function linkStudentToUser(studentId, userId) {
    return requestJson(`/api/admin/students/${studentId}/link-user/${userId}`, {
        method: "PUT",
    });
}

export function unlinkStudent(studentId) {
    return requestJson(`/api/admin/students/${studentId}/link-user`, {
        method: "DELETE",
    });
}

export function unlinkUser(userId) {
    return requestJson(`/api/users/${userId}/student`, {
        method: "DELETE",
    });
}
