import { requestHeaders, responseJson } from "./http.js";

export async function getSession(signal) {
    const response = await fetch("/api/profile/account", {
        signal,
        headers: requestHeaders,
        cache: "no-store",
    });

    if (response.status === 401) return { status: "sign-in" };

    // A custom role may have directory access without profile access.
    if (response.status === 403) return { status: "ready", account: null };

    return { status: "ready", account: await responseJson(response) };
}
