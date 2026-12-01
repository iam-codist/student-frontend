function request(path, signal) {
    return fetch(path, {
        signal,
        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
        headers: {
            Accept: "application/json",
            "X-Requested-With": "XMLHttpRequest",
        },
    });
}

export async function loadStudentView(signal) {
    const directory = await request("/api/students", signal);

    if (directory.ok) {
        const students = await directory.json();
        if (!Array.isArray(students)) {
            throw new Error("Unexpected student directory response");
        }
        return { kind: "directory", students };
    }

    if (directory.status === 401) {
        return { kind: "sign-in" };
    }

    if (directory.status !== 403) {
        throw new Error(`Student directory request failed (${directory.status})`);
    }

    const profile = await request("/api/profile/student", signal);
    if (profile.ok) {
        return { kind: "profile", students: [await profile.json()] };
    }
    if (profile.status === 401) {
        return { kind: "sign-in" };
    }
    if (profile.status === 403) {
        return { kind: "forbidden" };
    }
    if (profile.status === 404 && (await profile.json()).code === "PROFILE_NOT_LINKED") {
        return { kind: "unlinked" };
    }
    throw new Error(`Student profile request failed (${profile.status})`);
}
