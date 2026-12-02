import { useEffect, useState } from "react";
import { getLinkReviewQueue, reviewProfileLink } from "../../api/linkRequestApi.js";

export default function LinkRequestQueue() {
    const [queue, setQueue] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        getLinkReviewQueue(controller.signal)
            .then((data) => { if (!controller.signal.aborted) setQueue(data); })
            .catch((error) => { if (!controller.signal.aborted) setError(error.message); });
        return () => controller.abort();
    }, [attempt]);

    function refresh() {
        setError("");
        setQueue(null);
        setAttempt((value) => value + 1);
    }

    async function review(request, decision, studentId) {
        setBusy(true);
        setMessage("");
        setError("");
        try {
            await reviewProfileLink(request.id, decision, studentId);
            setMessage(decision === "approve" ? `Linked the record to ${request.username}.` : `Declined the request from ${request.username}.`);
            refresh();
        } catch (error) {
            setError(error.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="notice link-panel" aria-label="Academic profile link requests">
            <h2>Academic profile link requests</h2>
            <p>Verify the student’s identity against the academic record before approving.</p>
            <button className="button-secondary" type="button" disabled={busy} onClick={refresh}>Refresh requests</button>
            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}
            {!queue && !error && <p role="status">Loading requests…</p>}
            {queue?.requests.length === 0 && <p>No requests awaiting review.</p>}

            <ul className="link-queue">
                {queue?.requests.map((request) => {
                    const candidate = queue.records.find((record) => record.rollNumber.toLowerCase() === request.rollNumber.toLowerCase());
                    return (
                        <li key={request.id} className="student-card">
                            <strong>{request.username}</strong>
                            <p>{request.email} · Requested {request.rollNumber}</p>
                            <p>{candidate ? `${candidate.name} · ${candidate.department} · Record ${candidate.id}` : "No unlinked record matches this roll number."}</p>
                            <div className="link-actions">
                                <button className="button-secondary" type="button" disabled={busy} onClick={() => review(request, "reject")}>Decline</button>
                                <button type="button" disabled={busy || !candidate} onClick={() => review(request, "approve", candidate.id)}>Approve and link</button>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
