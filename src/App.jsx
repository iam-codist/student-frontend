import { useCallback, useEffect, useMemo, useState } from "react";
import StudentDetails from "./StudentDetails";
import AdminDashboard from "./components/AdminDashboard";
import LinkRequestForm from "./components/LinkRequestForm";
import LoginPage from "./components/LoginPage";
import { loadStudentView, logoutSession } from "./studentApi";

const buttonClass =
    "inline-flex min-h-10 items-center rounded-lg bg-[#124a39] px-4 text-sm font-semibold text-white hover:bg-[#0a3629] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#124a39]";

function DirectoryNotice({ kind, onRetry, account }) {
    if (kind === "loading") {
        return <p role="status" className="mt-6 text-[#506358]">Loading student records…</p>;
    }

    const notices = {
        forbidden: ["Access restricted", "Your account does not have permission to view academic records."],
        unlinked: ["No academic profile linked", "Ask an administrator to link your account to your student record."],
        error: ["Student records are unavailable", "Check that Spring Boot is running, then try again."],
        directory: ["No students found", "The student directory is empty."],
    };
    const [title, description] = notices[kind] || notices.error;

    return (
        <section className="mt-6 rounded-2xl border border-[#dfe7e1] bg-white p-6" role={kind === "error" ? "alert" : undefined}>
            <h2 className="text-xl font-bold tracking-tight">{title}</h2>
            <p className="mt-2 text-sm text-[#506358]">{description}</p>
            {kind === "unlinked" && "linkRequest" in (account ?? {}) && (
                <LinkRequestForm initialRequest={account.linkRequest} />
            )}
            {(kind === "error" || kind === "unlinked") && (
                <button className={`mt-5 ${buttonClass}`} type="button" onClick={onRetry}>
                    {kind === "unlinked" ? "Check again" : "Try again"}
                </button>
            )}
        </section>
    );
}

function App() {
    const [view, setView] = useState({ kind: "loading", account: null, students: [] });
    const [attempt, setAttempt] = useState(0);
    const [activeSection, setActiveSection] = useState("admin"); // "admin" | "directory"
    const [searchQuery, setSearchQuery] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("all");
    const [signingOut, setSigningOut] = useState(false);
    const [signOutError, setSignOutError] = useState("");

    const refreshView = useCallback(() => {
        setAttempt((previous) => previous + 1);
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        loadStudentView(controller.signal)
            .then((result) => {
                if (!controller.signal.aborted) setView(result);
            })
            .catch(() => {
                if (!controller.signal.aborted) setView({ kind: "error", account: null, students: [] });
            });

        return () => controller.abort();
    }, [attempt]);

    function retry() {
        setView({ kind: "loading", account: null, students: [] });
        refreshView();
    }

    async function handleSignOut() {
        setSigningOut(true);
        setSignOutError("");
        try {
            await logoutSession();
            window.location.reload();
        } catch {
            setSignOutError("Could not confirm sign-out. Please try again.");
            setSigningOut(false);
        }
    }

    const account = view.account;
    const isAdmin = Boolean(
        account && ((account.roles && account.roles.includes("ADMIN")) || account.role === "ADMIN")
    );
    const personal = ["profile", "unlinked", "forbidden"].includes(view.kind);
    const signedIn = Boolean(account) && view.kind !== "sign-in";
    const students = useMemo(() => view.students ?? [], [view.students]);

    const departments = useMemo(() => {
        const unique = new Set(students.map((s) => s.department).filter(Boolean));
        return Array.from(unique).sort((a, b) => a.localeCompare(b));
    }, [students]);

    const filteredStudents = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return students.filter((s) => {
            if (departmentFilter !== "all" && s.department !== departmentFilter) return false;
            if (!q) return true;
            return s.name.toLowerCase().includes(q) || s.rollNumber.toLowerCase().includes(q);
        });
    }, [students, searchQuery, departmentFilter]);

    const showAdminDashboard = signedIn && isAdmin && activeSection === "admin";

    return (
        <>
            <header className="border-b border-[#e3e8e4] bg-white">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5 py-4 sm:px-8">
                    <span
                        aria-hidden="true"
                        className="grid size-9 place-items-center rounded-xl bg-[#124a39] text-sm font-extrabold text-white"
                    >
                        S
                    </span>
                    <span className="text-sm font-bold tracking-tight text-[#16372b]">Student Management</span>

                    {signedIn && isAdmin && (
                        <nav aria-label="Workspace sections" className="ml-2 flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => setActiveSection("admin")}
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#124a39] ${
                                    activeSection === "admin"
                                        ? "bg-[#124a39] text-white"
                                        : "text-[#506358] hover:bg-[#f4f6f2] hover:text-[#142d23]"
                                }`}
                            >
                                Admin Dashboard
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveSection("directory")}
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#124a39] ${
                                    activeSection === "directory"
                                        ? "bg-[#124a39] text-white"
                                        : "text-[#506358] hover:bg-[#f4f6f2] hover:text-[#142d23]"
                                }`}
                            >
                                Student Directory
                            </button>
                        </nav>
                    )}

                    {signedIn && (
                        <div className="ml-auto flex items-center gap-3">
                            <div className="hidden text-right sm:block">
                                <p className="text-xs font-semibold text-[#142d23]">{account.username}</p>
                                <p className="text-[11px] text-[#506358]">
                                    {(account.roles?.length ? account.roles : [account.role]).filter(Boolean).join(", ")}
                                </p>
                            </div>
                            <button
                                type="button"
                                disabled={signingOut}
                                onClick={handleSignOut}
                                className="text-sm font-semibold text-[#124a39] underline underline-offset-4 hover:text-[#0a3629] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#124a39]"
                            >
                                {signingOut ? "Signing out…" : "Sign out"}
                            </button>
                        </div>
                    )}
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-5 pt-7 pb-12 sm:px-8 sm:pt-10">
                {signOutError && (
                    <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                        {signOutError}
                    </p>
                )}
                {view.kind === "sign-in" ? (
                    <LoginPage
                        onSuccess={() => {
                            setView({ kind: "loading", account: null, students: [] });
                            refreshView();
                        }}
                    />
                ) : (
                    <>
                        <div className="directory-banner relative isolate flex min-h-40 flex-wrap items-end justify-between gap-x-8 gap-y-5 overflow-hidden rounded-2xl px-6 py-7 text-white sm:min-h-48 sm:px-10 sm:py-9">
                            <div>
                                <h1 className="max-w-xl text-3xl leading-tight font-semibold tracking-tight sm:text-5xl">
                                    {showAdminDashboard
                                        ? "Admin onboarding & offboarding"
                                        : personal
                                          ? "My academic profile"
                                          : "Student directory"}
                                </h1>
                                {showAdminDashboard && (
                                    <p className="mt-2 max-w-xl text-sm text-[#d9f3e6]/90">
                                        Onboard users and student records, link academic profiles, manage roles, and
                                        offboard departing accounts.
                                    </p>
                                )}
                            </div>
                            {view.kind === "directory" && !showAdminDashboard && (
                                <p className="rounded-full border border-white/25 bg-[#143e33] px-3.5 py-1.5 text-sm font-semibold text-[#d9f3e6]">
                                    {filteredStudents.length} {filteredStudents.length === 1 ? "student" : "students"}
                                </p>
                            )}
                        </div>

                        {showAdminDashboard ? (
                            <AdminDashboard
                                currentUser={account}
                                students={students}
                                onRefreshDirectory={async () => {
                                    const updated = await loadStudentView();
                                    setView(updated);
                                }}
                            />
                        ) : view.kind === "directory" ? (
                            students.length > 0 ? (
                                <>
                                    <div className="mt-6 flex flex-wrap items-center gap-3">
                                        <input
                                            type="search"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search by name or roll number…"
                                            aria-label="Search students by name or roll number"
                                            className="min-w-60 flex-1 rounded-xl border border-[#dfe7e1] bg-white px-4 py-2.5 text-sm text-[#142d23] placeholder:text-[#7a8d82] focus-visible:outline-2 focus-visible:outline-[#124a39]"
                                        />
                                        <select
                                            value={departmentFilter}
                                            onChange={(e) => setDepartmentFilter(e.target.value)}
                                            aria-label="Filter by department"
                                            className="rounded-xl border border-[#dfe7e1] bg-white px-4 py-2.5 text-sm text-[#142d23] focus-visible:outline-2 focus-visible:outline-[#124a39]"
                                        >
                                            <option value="all">All departments</option>
                                            {departments.map((dept) => (
                                                <option key={dept} value={dept}>
                                                    {dept}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {filteredStudents.length > 0 ? (
                                        <ul
                                            aria-label="Students"
                                            className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                                        >
                                            {filteredStudents.map(({ id, name, department, rollNumber }) => (
                                                <li key={id}>
                                                    <StudentDetails
                                                        name={name}
                                                        department={department}
                                                        rollNumber={rollNumber}
                                                    />
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <section className="mt-6 rounded-2xl border border-[#dfe7e1] bg-white p-6">
                                            <h2 className="text-xl font-bold tracking-tight">No matching students</h2>
                                            <p className="mt-2 text-sm text-[#506358]">
                                                Try clearing your search or department filter.
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSearchQuery("");
                                                    setDepartmentFilter("all");
                                                }}
                                                className={`mt-4 ${buttonClass}`}
                                            >
                                                Clear filters
                                            </button>
                                        </section>
                                    )}
                                </>
                            ) : (
                                <DirectoryNotice kind="directory" onRetry={retry} />
                            )
                        ) : students.length > 0 ? (
                            <ul aria-label="Academic profile" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {students.map(({ id, name, department, rollNumber }) => (
                                    <li key={id}>
                                        <StudentDetails name={name} department={department} rollNumber={rollNumber} />
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <DirectoryNotice kind={view.kind} account={account} onRetry={retry} />
                        )}
                    </>
                )}
            </main>
        </>
    );
}

export default App;
