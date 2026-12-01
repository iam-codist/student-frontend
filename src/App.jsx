import { useEffect, useState } from "react";
import StudentDetails from "./StudentDetails";
import { loadStudentView } from "./studentApi";

const buttonClass = "inline-flex min-h-10 items-center rounded-lg bg-[#124a39] px-4 text-sm font-semibold text-white hover:bg-[#0a3629] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#124a39]";

function DirectoryNotice({ kind, onRetry }) {
    if (kind === "loading") {
        return <p role="status" className="mt-6 text-[#506358]">Loading student records…</p>;
    }

    const notices = {
        "sign-in": ["Sign in to continue", "Use your Spring Boot account to view the student records available to you."],
        forbidden: ["Access restricted", "Your account does not have permission to view academic records."],
        unlinked: ["No academic profile linked", "Ask an administrator to link your account to your student record."],
        error: ["Student records are unavailable", "Check that Spring Boot is running, then try again."],
        directory: ["No students found", "The student directory is empty."],
    };
    const [title, description] = notices[kind];

    return (
        <section className="mt-6 rounded-2xl border border-[#dfe7e1] bg-white p-6" role={kind === "error" ? "alert" : undefined}>
            <h2 className="text-xl font-bold tracking-tight">{title}</h2>
            <p className="mt-2 text-sm text-[#506358]">{description}</p>
            {kind === "sign-in" && <a className={`mt-5 ${buttonClass}`} href="/login">Sign in</a>}
            {kind === "error" && <button className={`mt-5 ${buttonClass}`} type="button" onClick={onRetry}>Try again</button>}
        </section>
    );
}

function App() {
    const [view, setView] = useState({ kind: "loading" });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        loadStudentView(controller.signal)
            .then((result) => {
                if (!controller.signal.aborted) setView(result);
            })
            .catch(() => {
                if (!controller.signal.aborted) setView({ kind: "error" });
            });

        return () => controller.abort();
    }, [attempt]);

    function retry() {
        setView({ kind: "loading" });
        setAttempt((previous) => previous + 1);
    }

    const personal = ["profile", "unlinked", "forbidden"].includes(view.kind);
    const signedIn = personal || view.kind === "directory";
    const students = view.students ?? [];

    return (
        <>
            <header className="border-b border-[#e3e8e4] bg-white">
                <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-4 sm:px-8">
                    <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl bg-[#124a39] text-sm font-extrabold text-white">S</span>
                    <span className="text-sm font-bold tracking-tight text-[#16372b]">Student Management</span>
                    {signedIn && <a className="ml-auto text-sm font-semibold text-[#124a39] underline underline-offset-4" href="/logout">Sign out</a>}
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-5 pt-7 pb-12 sm:px-8 sm:pt-10">
                <div className="directory-banner relative isolate flex min-h-44 flex-wrap items-end justify-between gap-x-8 gap-y-5 overflow-hidden rounded-2xl px-6 py-7 text-white sm:min-h-52 sm:px-10 sm:py-9">
                    <h1 className="max-w-xl text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
                        {personal ? "My academic profile" : "Student directory"}
                    </h1>
                    {view.kind === "directory" && (
                        <p className="rounded-full border border-white/25 bg-[#143e33] px-3.5 py-1.5 text-sm font-semibold text-[#d9f3e6]">
                            {students.length} {students.length === 1 ? "student" : "students"}
                        </p>
                    )}
                </div>

                {students.length > 0 ? (
                    <ul aria-label={personal ? "Academic profile" : "Students"} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {students.map(({ id, name, department, rollNumber }) => (
                            <li key={id}>
                                <StudentDetails name={name} department={department} rollNumber={rollNumber} />
                            </li>
                        ))}
                    </ul>
                ) : (
                    <DirectoryNotice kind={view.kind} onRetry={retry} />
                )}
            </main>
        </>
    );
}

export default App;
