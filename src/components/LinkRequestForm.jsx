import { useState } from "react";
import { submitStudentLinkRequest } from "../studentApi";

export default function LinkRequestForm({ initialRequest }) {
    const [request, setRequest] = useState(initialRequest);
    const [rollNumber, setRollNumber] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    async function submit(event) {
        event.preventDefault();
        setError("");
        setSaving(true);
        try {
            setRequest(await submitStudentLinkRequest(rollNumber.trim()));
        } catch (error) {
            setError(error.message);
        } finally {
            setSaving(false);
        }
    }

    if (request?.status === "PENDING") {
        return (
            <p role="status" className="mt-4 rounded-lg bg-[#eef8f2] p-3 text-sm text-[#124a39]">
                Your request for roll number <strong>{request.rollNumber}</strong> is awaiting admin review.
            </p>
        );
    }

    return (
        <form onSubmit={submit} className="mt-5 max-w-sm space-y-3">
            {request?.status === "REJECTED" && (
                <p role="status" className="text-sm text-[#506358]">
                    Your previous request for {request.rollNumber} was declined. You can submit a new request.
                </p>
            )}
            <label className="block text-sm font-semibold">
                Roll number
                <input required maxLength={255} value={rollNumber} onChange={(event) => setRollNumber(event.target.value)}
                    className="mt-1 block w-full rounded-lg border border-[#cfd9d2] px-3 py-2" />
            </label>
            <button type="submit" disabled={saving || !rollNumber.trim()} className="rounded-lg bg-[#124a39] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
                {saving ? "Submitting…" : "Request profile link"}
            </button>
            {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        </form>
    );
}
