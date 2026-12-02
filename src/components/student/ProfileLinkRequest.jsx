import { useState } from "react";
import { requestProfileLink } from "../../api/linkRequestApi.js";

export default function ProfileLinkRequest({ savedRequest, onRefresh }) {
    const [request, setRequest] = useState(savedRequest);
    const [rollNumber, setRollNumber] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    async function submit(event) {
        event.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            setRequest(await requestProfileLink(rollNumber.trim()));
        } catch (error) {
            setError(error.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section className="notice link-panel">
            <h2>No academic profile linked</h2>
            {request?.status === "PENDING" ? (
                <p role="status">Your request for roll number <strong>{request.rollNumber}</strong> is awaiting admin review.</p>
            ) : (
                <form className="link-form" onSubmit={submit}>
                    <p>{request?.status === "REJECTED"
                        ? "Your previous request was declined. You can submit a corrected roll number."
                        : "Enter your roll number so an administrator can verify and link your record."}</p>
                    <label>Roll number
                        <input value={rollNumber} onChange={(event) => setRollNumber(event.target.value)} required maxLength={255} />
                    </label>
                    <button type="submit" disabled={submitting || !rollNumber.trim()}>
                        {submitting ? "Submitting…" : "Request profile link"}
                    </button>
                </form>
            )}
            {error && <p role="alert">{error}</p>}
            <button type="button" className="button-secondary" onClick={onRefresh}>Check again</button>
        </section>
    );
}
