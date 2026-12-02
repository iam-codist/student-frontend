import { useEffect, useState } from "react";
import { getStudents } from "../../api/studentApi.js";
import StudentDetails from "./StudentDetails.jsx";

export default function StudentDirectory() {
    const [directory, setDirectory] = useState({ status: "loading" });

    useEffect(() => {
        const controller = new AbortController();

        getStudents(controller.signal)
            .then((result) => {
                if (!controller.signal.aborted) setDirectory(result);
            })
            .catch(() => {
                if (!controller.signal.aborted) setDirectory({ status: "error" });
            });

        return () => controller.abort();
    }, []);

    const { status, students } = directory;

    return (
        <section className="directory" aria-labelledby="directory-heading">
            <h2 id="directory-heading">Student directory</h2>
            {status === "loading" && <p role="status">Loading students…</p>}
            {status === "sign-in" && (
                <p className="notice">Your session has ended. <a href="/login">Sign in again</a>.</p>
            )}
            {status === "forbidden" && (
                <p className="notice">Your account does not have permission to view the directory.</p>
            )}
            {status === "error" && (
                <div className="notice">
                    <p role="alert">Could not load students. Check that Spring Boot is running, then try again.</p>
                    <button type="button" onClick={() => window.location.reload()}>Try again</button>
                </div>
            )}
            {status === "ready" && students.length === 0 && <p>No students found.</p>}
            {status === "ready" && students.length > 0 && (
                <ul className="student-list" role="list">
                    {students.map((student) => (
                        <li key={student.id}>
                            <StudentDetails student={student} />
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
