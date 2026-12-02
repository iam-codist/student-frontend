export const requestHeaders = {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
};

export async function responseJson(response) {
    if (response.ok) return response.status === 204 ? null : response.json();

    const problem = await response.json().catch(() => null);
    throw new Error(problem?.detail || `Request failed (${response.status})`);
}
