import { useCallback, useEffect, useMemo, useState } from "react";
import {
    approveStudentLinkRequest,
    assignUserRoles,
    createStudent,
    createUser,
    deleteStudent,
    fetchRoles,
    fetchStudentLinkRequests,
    fetchUnlinkedStudents,
    fetchUnlinkedUsers,
    fetchUsers,
    linkStudentToUser,
    rejectStudentLinkRequest,
    setUserEnabled,
    unlinkStudent,
    unlinkUser,
    updateStudent,
} from "../studentApi";

const inputClass =
    "mt-1 w-full rounded-lg border border-[#cfd9d2] bg-white px-3 py-2 text-sm text-[#142d23] placeholder:text-[#7a8d82] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#124a39]";

const primaryBtn =
    "inline-flex min-h-9 items-center justify-center rounded-lg bg-[#124a39] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#0a3629] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#124a39]";

const secondaryBtn =
    "inline-flex min-h-9 items-center justify-center rounded-lg border border-[#cfd9d2] bg-white px-3 py-1.5 text-xs font-semibold text-[#142d23] transition hover:bg-[#f4f6f2] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#124a39]";

const dangerBtn =
    "inline-flex min-h-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-800 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700";

const emptyUser = { username: "", email: "", password: "", role: "STUDENT" };

function hasRole(user, role) {
    return user.roles?.length ? user.roles.includes(role) : user.role === role;
}

function AdminDashboard({ currentUser, students, onRefreshDirectory }) {
    const [tab, setTab] = useState("onboarding");
    const showingTeachers = tab === "teachers";
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [unlinkedStudents, setUnlinkedStudents] = useState([]);
    const [unlinkedUsers, setUnlinkedUsers] = useState([]);
    const [linkRequests, setLinkRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [feedback, setFeedback] = useState("");
    const [busyKey, setBusyKey] = useState("");

    // Onboarding: New User form
    const [userDraft, setUserDraft] = useState(emptyUser);
    const [teacherDraft, setTeacherDraft] = useState(emptyUser);
    const newUser = showingTeachers ? teacherDraft : userDraft;
    const setNewUser = showingTeachers ? setTeacherDraft : setUserDraft;

    // Onboarding: New Student form
    const [newStudent, setNewStudent] = useState({ id: "", name: "", department: "", rollNumber: "", linkUserId: "" });

    // Onboarding: Pair existing
    const [pairStudentId, setPairStudentId] = useState("");
    const [pairUserId, setPairUserId] = useState("");

    // Users & Offboarding filters / modals
    const [userQuery, setUserQuery] = useState("");
    const [userStatusFilter, setUserStatusFilter] = useState("all"); // "all" | "active" | "disabled"
    const [editingRolesUser, setEditingRolesUser] = useState(null);
    const [selectedRoles, setSelectedRoles] = useState([]);
    const [offboardTarget, setOffboardTarget] = useState(null);

    // Student records filter / edit
    const [studentQuery, setStudentQuery] = useState("");
    const [editingStudent, setEditingStudent] = useState(null);

    const fetchAdminSnapshot = useCallback(async (signal) => {
        const [userList, roleList, unlinkedStuds, unlinkedUsrs, pendingRequests] = await Promise.all([
            fetchUsers(signal),
            fetchRoles(signal),
            fetchUnlinkedStudents(signal),
            fetchUnlinkedUsers(signal),
            fetchStudentLinkRequests(signal),
        ]);
        return { userList, roleList, unlinkedStuds, unlinkedUsrs, pendingRequests };
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        fetchAdminSnapshot(controller.signal)
            .then(({ userList, roleList, unlinkedStuds, unlinkedUsrs, pendingRequests }) => {
                if (controller.signal.aborted) return;
                setUsers(userList);
                setRoles(roleList);
                setUnlinkedStudents(unlinkedStuds);
                setUnlinkedUsers(unlinkedUsrs);
                setLinkRequests(pendingRequests);
                setError("");
            })
            .catch((err) => {
                if (!controller.signal.aborted) {
                    setError(err.message || "Failed to load admin data.");
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [fetchAdminSnapshot]);

    async function refreshAll() {
        setLoading(true);
        try {
            const [{ userList, roleList, unlinkedStuds, unlinkedUsrs, pendingRequests }] = await Promise.all([
                fetchAdminSnapshot(),
                onRefreshDirectory?.(),
            ]);
            setUsers(userList);
            setRoles(roleList);
            setUnlinkedStudents(unlinkedStuds);
            setUnlinkedUsers(unlinkedUsrs);
            setLinkRequests(pendingRequests);
        } catch (err) {
            setError(err.message || "Failed to refresh admin data.");
        } finally {
            setLoading(false);
        }
    }

    function clearMessages() {
        setError("");
        setFeedback("");
    }

    async function reviewLinkRequest(request, studentId) {
        clearMessages();
        setBusyKey(`review-link-${request.id}`);
        try {
            if (studentId) await approveStudentLinkRequest(request.id, studentId);
            else await rejectStudentLinkRequest(request.id);
            setFeedback(studentId ? `Linked the academic record to ${request.username}.` : `Declined the request from ${request.username}.`);
            await refreshAll();
        } catch (error) {
            setError(error.message);
        } finally {
            setBusyKey("");
        }
    }

    // --- Onboarding Handlers ---
    async function handleCreateUser(e) {
        e.preventDefault();
        clearMessages();
        setBusyKey("create-user");
        const role = showingTeachers ? "TEACHER" : newUser.role;
        let created;
        try {
            created = await createUser(newUser);
            setNewUser(emptyUser);
            if (role !== "STUDENT") {
                await assignUserRoles(created.id, [role]);
            }
            setFeedback(showingTeachers
                ? `Onboarded teacher "${created.username}".`
                : `Onboarded user "${created.username}" with role ${role}.`);
            await refreshAll();
        } catch (err) {
            if (created) {
                await refreshAll();
                setError(
                    `Created "${created.username}", but could not assign ${role}. ` +
                    "Use Users & Offboarding → Roles to complete setup."
                );
            } else {
                setError(err.message || "Could not create user.");
            }
        } finally {
            setBusyKey("");
        }
    }

    async function handleCreateStudent(e) {
        e.preventDefault();
        clearMessages();
        const parsedId = Number(newStudent.id);
        if (!Number.isInteger(parsedId) || parsedId <= 0) {
            setError("Student ID must be a positive whole number.");
            return;
        }
        setBusyKey("create-student");
        try {
            const created = await createStudent({
                id: parsedId,
                name: newStudent.name.trim(),
                department: newStudent.department.trim(),
                rollNumber: newStudent.rollNumber.trim(),
            });
            if (newStudent.linkUserId) {
                await linkStudentToUser(created.id, Number(newStudent.linkUserId));
            }
            setNewStudent({ id: "", name: "", department: "", rollNumber: "", linkUserId: "" });
            setFeedback(
                newStudent.linkUserId
                    ? `Onboarded student "${created.name}" and linked to user account.`
                    : `Onboarded student "${created.name}" (ready to link to a user account).`
            );
            await refreshAll();
        } catch (err) {
            setError(err.message || "Could not create student record.");
        } finally {
            setBusyKey("");
        }
    }

    async function handleLinkPair(e) {
        e.preventDefault();
        clearMessages();
        if (!pairStudentId || !pairUserId) {
            setError("Select both an unlinked student record and an eligible user account.");
            return;
        }
        setBusyKey("link-pair");
        try {
            await linkStudentToUser(Number(pairStudentId), Number(pairUserId));
            setPairStudentId("");
            setPairUserId("");
            setFeedback("Successfully linked user account to student academic record.");
            await refreshAll();
        } catch (err) {
            setError(err.message || "Could not link account to student record.");
        } finally {
            setBusyKey("");
        }
    }

    // --- User Role & Offboarding Handlers ---
    function openRolesModal(user) {
        clearMessages();
        setEditingRolesUser(user);
        setSelectedRoles(user.roles && user.roles.length > 0 ? [...user.roles] : [user.role].filter(Boolean));
    }

    function toggleRoleSelection(roleName) {
        setSelectedRoles((prev) =>
            prev.includes(roleName) ? prev.filter((r) => r !== roleName) : [...prev, roleName]
        );
    }

    async function handleSaveRoles(e) {
        e.preventDefault();
        if (!editingRolesUser) return;
        clearMessages();
        setBusyKey(`roles-${editingRolesUser.id}`);
        try {
            await assignUserRoles(editingRolesUser.id, selectedRoles);
            setFeedback(`Updated roles for "${editingRolesUser.username}".`);
            setEditingRolesUser(null);
            await refreshAll();
        } catch (err) {
            setError(err.message || "Could not update roles.");
        } finally {
            setBusyKey("");
        }
    }

    async function handleOffboardConfirm(unlinkRecord) {
        if (!offboardTarget) return;
        clearMessages();
        setBusyKey(`offboard-${offboardTarget.id}`);
        try {
            if (unlinkRecord) {
                await unlinkUser(offboardTarget.id);
            }
            await setUserEnabled(offboardTarget.id, false);
            setFeedback(
                unlinkRecord
                    ? `Offboarded "${offboardTarget.username}": academic record unlinked and account disabled.`
                    : `Disabled login access for "${offboardTarget.username}".`
            );
            setOffboardTarget(null);
            await refreshAll();
        } catch (err) {
            setError(err.message || "Offboarding failed.");
        } finally {
            setBusyKey("");
        }
    }

    async function handleReactivateUser(user) {
        clearMessages();
        setBusyKey(`reactivate-${user.id}`);
        try {
            await setUserEnabled(user.id, true);
            setFeedback(`Reactivated account "${user.username}".`);
            await refreshAll();
        } catch (err) {
            setError(err.message || "Could not reactivate user.");
        } finally {
            setBusyKey("");
        }
    }

    // --- Student Record Edit / Unlink / Delete ---
    async function handleSaveStudentEdit(e) {
        e.preventDefault();
        if (!editingStudent) return;
        clearMessages();
        setBusyKey(`edit-student-${editingStudent.id}`);
        try {
            await updateStudent(editingStudent.id, {
                id: editingStudent.id,
                name: editingStudent.name.trim(),
                department: editingStudent.department.trim(),
                rollNumber: editingStudent.rollNumber.trim(),
            });
            setFeedback(`Updated student record "${editingStudent.name}".`);
            setEditingStudent(null);
            await refreshAll();
        } catch (err) {
            setError(err.message || "Could not update student record.");
        } finally {
            setBusyKey("");
        }
    }

    async function handleUnlinkStudentRecord(student) {
        clearMessages();
        setBusyKey(`unlink-student-${student.id}`);
        try {
            await unlinkStudent(student.id);
            setFeedback(`Unlinked user account from "${student.name}".`);
            await refreshAll();
        } catch (err) {
            setError(err.message || "Could not unlink student record.");
        } finally {
            setBusyKey("");
        }
    }

    async function handleDeleteStudentRecord(student) {
        clearMessages();
        if (!window.confirm(`Permanently remove academic record for "${student.name}" (${student.rollNumber})?`)) {
            return;
        }
        setBusyKey(`delete-student-${student.id}`);
        try {
            await deleteStudent(student.id);
            setFeedback(`Removed student record "${student.name}".`);
            await refreshAll();
        } catch (err) {
            setError(err.message || "Could not delete student record.");
        } finally {
            setBusyKey("");
        }
    }

    // --- Derived Lists ---
    const unlinkedStudentIds = useMemo(() => new Set(unlinkedStudents.map((s) => s.id)), [unlinkedStudents]);
    const availableRoleNames = useMemo(
        () => (roles.length > 0 ? roles.map((r) => r.name) : ["ADMIN", "TEACHER", "STUDENT"]),
        [roles]
    );

    const teacherCount = users.filter((user) => hasRole(user, "TEACHER")).length;
    const filteredUsers = useMemo(() => {
        const q = userQuery.trim().toLowerCase();
        return users.filter((u) => {
            if (showingTeachers && !hasRole(u, "TEACHER")) return false;
            if (userStatusFilter === "active" && !u.enabled) return false;
            if (userStatusFilter === "disabled" && u.enabled) return false;
            if (!q) return true;
            return (
                u.username.toLowerCase().includes(q) ||
                u.email.toLowerCase().includes(q) ||
                (u.roles || []).some((r) => r.toLowerCase().includes(q))
            );
        });
    }, [users, showingTeachers, userQuery, userStatusFilter]);

    const filteredStudents = useMemo(() => {
        const q = studentQuery.trim().toLowerCase();
        if (!q) return students;
        return students.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                s.department.toLowerCase().includes(q) ||
                s.rollNumber.toLowerCase().includes(q) ||
                String(s.id).includes(q)
        );
    }, [students, studentQuery]);

    const activeUserCount = users.filter((u) => u.enabled).length;
    const disabledUserCount = users.length - activeUserCount;

    const onboardUserForm = (
        <form onSubmit={handleCreateUser} className="rounded-2xl border border-[#dfe7e1] bg-white p-6">
            <h2 className="text-lg font-bold text-[#142d23]">{showingTeachers ? "Onboard Teacher" : "1. Onboard User Account"}</h2>
            <p className="mt-1 text-xs text-[#506358]">
                {showingTeachers ? "Create a staff account with the TEACHER role." : "Create login credentials and select an initial role."}
            </p>
            <div className="mt-4 space-y-3">
                <div>
                    <label htmlFor="onboard-username" className="block text-xs font-semibold text-[#142d23]">
                        Username
                    </label>
                    <input
                        id="onboard-username"
                        type="text"
                        required
                        minLength={3}
                        value={newUser.username}
                        onChange={(e) => setNewUser((p) => ({ ...p, username: e.target.value }))}
                        placeholder="e.g. priya.nair"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label htmlFor="onboard-email" className="block text-xs font-semibold text-[#142d23]">
                        Email
                    </label>
                    <input
                        id="onboard-email"
                        type="email"
                        required
                        value={newUser.email}
                        onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
                        placeholder="priya.nair@university.edu"
                        className={inputClass}
                    />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                        <label htmlFor="onboard-password" className="block text-xs font-semibold text-[#142d23]">
                            Temporary Password
                        </label>
                        <input
                            id="onboard-password"
                            type="password"
                            autoComplete="new-password"
                            required
                            minLength={8}
                            value={newUser.password}
                            onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
                            placeholder="Min 8 characters"
                            className={inputClass}
                        />
                    </div>
                    {!showingTeachers && (
                        <div>
                            <label htmlFor="onboard-role" className="block text-xs font-semibold text-[#142d23]">
                                Initial Role
                            </label>
                            <select
                                id="onboard-role"
                                value={newUser.role}
                                onChange={(e) => setNewUser((p) => ({ ...p, role: e.target.value }))}
                                className={inputClass}
                            >
                                {availableRoleNames.map((roleName) => (
                                    <option key={roleName} value={roleName}>
                                        {roleName}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>
            </div>
            <button type="submit" disabled={busyKey === "create-user"} className={`mt-5 w-full ${primaryBtn}`}>
                {busyKey === "create-user" ? "Creating account…" : `Create ${showingTeachers ? "teacher" : "user"} account`}
            </button>
        </form>
    );

    return (
        <section className="mt-6 space-y-6" aria-label="Admin onboarding and offboarding dashboard">
            {/* Summary Metrics */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#dfe7e1] bg-white p-4">
                    <p className="text-xs font-semibold text-[#506358]">Active / Offboarded Users</p>
                    <p className="mt-1 text-2xl font-bold text-[#142d23]">
                        {activeUserCount} <span className="text-sm font-medium text-[#506358]">/ {disabledUserCount} offboarded</span>
                    </p>
                </div>
                <div className="rounded-2xl border border-[#dfe7e1] bg-white p-4">
                    <p className="text-xs font-semibold text-[#506358]">Total Student Records</p>
                    <p className="mt-1 text-2xl font-bold text-[#142d23]">{students.length}</p>
                </div>
                <div className="rounded-2xl border border-[#dfe7e1] bg-white p-4">
                    <p className="text-xs font-semibold text-[#506358]">Unlinked Student Records</p>
                    <p className="mt-1 text-2xl font-bold text-[#142d23]">{unlinkedStudents.length}</p>
                </div>
                <div className="rounded-2xl border border-[#dfe7e1] bg-white p-4">
                    <p className="text-xs font-semibold text-[#506358]">Accounts Awaiting Profile Link</p>
                    <p className="mt-1 text-2xl font-bold text-[#142d23]">{unlinkedUsers.length}</p>
                </div>
            </div>

            {/* Sub-navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dfe7e1] pb-3">
                <div className="flex flex-wrap gap-2" role="tablist" aria-label="Admin management sections">
                    {[
                        { id: "onboarding", label: "Onboarding & Linking" },
                        { id: "link-requests", label: `Link Requests (${linkRequests.length})` },
                        { id: "teachers", label: `Teachers (${teacherCount})` },
                        { id: "users", label: `Users & Offboarding (${users.length})` },
                        { id: "students", label: `Student Records (${students.length})` },
                    ].map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={tab === item.id}
                            onClick={() => {
                                clearMessages();
                                setUserQuery("");
                                setUserStatusFilter("all");
                                setTab(item.id);
                                if (item.id === "link-requests") void refreshAll();
                            }}
                            className={`rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#124a39] ${
                                tab === item.id
                                    ? "bg-[#124a39] text-white"
                                    : "bg-white text-[#506358] border border-[#dfe7e1] hover:text-[#142d23]"
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
                <button type="button" onClick={refreshAll} disabled={loading} className={secondaryBtn}>
                    {loading ? "Refreshing…" : "Refresh data"}
                </button>
            </div>

            {error && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    {error}
                </div>
            )}

            {feedback && (
                <div role="status" className="rounded-xl border border-[#c7e4d3] bg-[#eef8f2] px-4 py-3 text-sm text-[#124a39]">
                    {feedback}
                </div>
            )}

            {/* TAB 1: ONBOARDING & LINKING */}
            {tab === "onboarding" && (
                <div className="space-y-6">
                    <div className="grid gap-6 lg:grid-cols-2">
                        {onboardUserForm}

                        {/* Onboard Student Academic Record */}
                        <form onSubmit={handleCreateStudent} className="rounded-2xl border border-[#dfe7e1] bg-white p-6">
                            <h2 className="text-lg font-bold text-[#142d23]">2. Onboard Student Record</h2>
                            <p className="mt-1 text-xs text-[#506358]">
                                Add an academic record and optionally link it to an unlinked student account.
                            </p>
                            <div className="mt-4 space-y-3">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="student-id" className="block text-xs font-semibold text-[#142d23]">
                                            Student ID
                                        </label>
                                        <input
                                            id="student-id"
                                            type="number"
                                            min={1}
                                            required
                                            value={newStudent.id}
                                            onChange={(e) => setNewStudent((p) => ({ ...p, id: e.target.value }))}
                                            placeholder="e.g. 101"
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="student-roll" className="block text-xs font-semibold text-[#142d23]">
                                            Roll Number
                                        </label>
                                        <input
                                            id="student-roll"
                                            type="text"
                                            required
                                            value={newStudent.rollNumber}
                                            onChange={(e) => setNewStudent((p) => ({ ...p, rollNumber: e.target.value }))}
                                            placeholder="e.g. CS-2026-014"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="student-name" className="block text-xs font-semibold text-[#142d23]">
                                            Full Name
                                        </label>
                                        <input
                                            id="student-name"
                                            type="text"
                                            required
                                            value={newStudent.name}
                                            onChange={(e) => setNewStudent((p) => ({ ...p, name: e.target.value }))}
                                            placeholder="e.g. Priya Nair"
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="student-dept" className="block text-xs font-semibold text-[#142d23]">
                                            Department
                                        </label>
                                        <input
                                            id="student-dept"
                                            type="text"
                                            required
                                            value={newStudent.department}
                                            onChange={(e) => setNewStudent((p) => ({ ...p, department: e.target.value }))}
                                            placeholder="e.g. Computer Science"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="student-link-user" className="block text-xs font-semibold text-[#142d23]">
                                        Link to User Account (optional)
                                    </label>
                                    <select
                                        id="student-link-user"
                                        value={newStudent.linkUserId}
                                        onChange={(e) => setNewStudent((p) => ({ ...p, linkUserId: e.target.value }))}
                                        className={inputClass}
                                    >
                                        <option value="">Leave unlinked for now</option>
                                        {unlinkedUsers.map((u) => (
                                            <option key={u.id} value={u.id}>
                                                {u.username} ({u.email})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <button type="submit" disabled={busyKey === "create-student"} className={`mt-5 w-full ${primaryBtn}`}>
                                {busyKey === "create-student" ? "Onboarding student…" : "Create student record"}
                            </button>
                        </form>
                    </div>

                    {/* Pair Unlinked Student & User */}
                    <form onSubmit={handleLinkPair} className="rounded-2xl border border-[#dfe7e1] bg-white p-6">
                        <h2 className="text-lg font-bold text-[#142d23]">3. Link Pending Student Account to Academic Record</h2>
                        <p className="mt-1 text-xs text-[#506358]">
                            Students who self-registered or have unlinked records cannot view their profile until linked here.
                        </p>
                        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                            <div>
                                <label htmlFor="pair-student" className="block text-xs font-semibold text-[#142d23]">
                                    Unlinked Student Record ({unlinkedStudents.length})
                                </label>
                                <select
                                    id="pair-student"
                                    value={pairStudentId}
                                    onChange={(e) => setPairStudentId(e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="">Select student record…</option>
                                    {unlinkedStudents.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            #{s.id} · {s.name} ({s.rollNumber})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="pair-user" className="block text-xs font-semibold text-[#142d23]">
                                    Eligible Unlinked User ({unlinkedUsers.length})
                                </label>
                                <select
                                    id="pair-user"
                                    value={pairUserId}
                                    onChange={(e) => setPairUserId(e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="">Select user account…</option>
                                    {unlinkedUsers.map((u) => (
                                        <option key={u.id} value={u.id}>
                                            {u.username} ({u.email})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <button
                                type="submit"
                                disabled={busyKey === "link-pair" || !pairStudentId || !pairUserId}
                                className={primaryBtn}
                            >
                                {busyKey === "link-pair" ? "Linking…" : "Link account"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* TAB 2: USERS & OFFBOARDING */}
            {tab === "link-requests" && (
                <section className="space-y-4 rounded-2xl border border-[#dfe7e1] bg-white p-6">
                    <h2 className="text-lg font-bold">Academic profile link requests</h2>
                    <p className="text-sm text-[#506358]">Verify the requester’s identity against the academic record before approving.</p>
                    {linkRequests.length === 0 && <p role="status" className="text-sm">{loading ? "Loading requests…" : "No requests awaiting review."}</p>}
                    {linkRequests.map((request) => {
                        const candidate = unlinkedStudents.find((student) => student.rollNumber.toLowerCase() === request.rollNumber.toLowerCase());
                        return (
                            <article key={request.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#dfe7e1] p-4">
                                <div>
                                    <h3 className="font-semibold">{request.username}</h3>
                                    <p className="text-sm text-[#506358]">{request.email} · Requested {request.rollNumber}</p>
                                    <p className="mt-1 text-sm">
                                        {candidate ? `${candidate.name} · ${candidate.department} · Record ${candidate.id}` : "No unlinked record matches this roll number."}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <button type="button" className={secondaryBtn} disabled={Boolean(busyKey)} onClick={() => reviewLinkRequest(request)}>
                                        Decline
                                    </button>
                                    <button type="button" className={primaryBtn} disabled={!candidate || Boolean(busyKey)} onClick={() => reviewLinkRequest(request, candidate.id)}>
                                        Approve and link
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </section>
            )}

            {(tab === "users" || showingTeachers) && (
                <div className="space-y-6">
                    {showingTeachers && onboardUserForm}
                    <div className="rounded-2xl border border-[#dfe7e1] bg-white p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-bold text-[#142d23]">{showingTeachers ? "Teacher Accounts & Offboarding" : "User Accounts & Offboarding"}</h2>
                                <p className="text-xs text-[#506358]">
                                    {showingTeachers ? "Offboard or reactivate teacher accounts." : "Manage roles and account access."}
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <input
                                    type="search"
                                    value={userQuery}
                                    onChange={(e) => setUserQuery(e.target.value)}
                                    placeholder="Search username, email, role…"
                                    aria-label="Search users"
                                    className="rounded-lg border border-[#cfd9d2] px-3 py-1.5 text-sm text-[#142d23] focus-visible:outline-2 focus-visible:outline-[#124a39]"
                                />
                                <select
                                    value={userStatusFilter}
                                    onChange={(e) => setUserStatusFilter(e.target.value)}
                                    aria-label="Filter users by status"
                                    className="rounded-lg border border-[#cfd9d2] bg-white px-3 py-1.5 text-sm text-[#142d23] focus-visible:outline-2 focus-visible:outline-[#124a39]"
                                >
                                    <option value="all">All statuses</option>
                                    <option value="active">Active only</option>
                                    <option value="disabled">Offboarded only</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full border-collapse text-left text-sm">
                                <thead>
                                    <tr className="border-b border-[#e8ede9] text-xs font-semibold text-[#506358]">
                                        <th className="py-2.5 pr-4">User</th>
                                        <th className="py-2.5 pr-4">Roles</th>
                                        <th className="py-2.5 pr-4">Status</th>
                                        <th className="py-2.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#e8ede9]">
                                    {filteredUsers.map((user) => {
                                        const isSelf = currentUser?.id === user.id;
                                        const userRoles = user.roles?.length ? user.roles : [user.role].filter(Boolean);
                                        return (
                                            <tr key={user.id} className="align-middle">
                                                <td className="py-3 pr-4">
                                                    <div className="font-semibold text-[#142d23]">
                                                        {user.username}
                                                        {isSelf && (
                                                            <span className="ml-2 rounded-full bg-[#e1f2e8] px-2 py-0.5 text-[11px] font-semibold text-[#124a39]">
                                                                You
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-xs text-[#506358]">{user.email}</div>
                                                </td>
                                                <td className="py-3 pr-4">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {userRoles.map((r) => (
                                                            <span
                                                                key={r}
                                                                className="rounded-md border border-[#dfe7e1] bg-[#f4f6f2] px-2 py-0.5 text-xs font-semibold text-[#142d23]"
                                                            >
                                                                {r}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="py-3 pr-4">
                                                    <span
                                                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                            user.enabled
                                                                ? "bg-[#e1f2e8] text-[#18583b]"
                                                                : "bg-red-50 text-red-800"
                                                        }`}
                                                    >
                                                        {user.enabled ? "Active" : "Offboarded"}
                                                    </span>
                                                </td>
                                                <td className="py-3 text-right">
                                                    <div className="inline-flex flex-wrap justify-end gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => openRolesModal(user)}
                                                            className={secondaryBtn}
                                                        >
                                                            Roles
                                                        </button>
                                                        {user.enabled ? (
                                                            <button
                                                                type="button"
                                                                disabled={isSelf}
                                                                title={isSelf ? "You cannot offboard your own active session" : "Offboard user"}
                                                                onClick={() => {
                                                                    clearMessages();
                                                                    setOffboardTarget(user);
                                                                }}
                                                                className={dangerBtn}
                                                            >
                                                                {showingTeachers ? "Offboard teacher" : "Offboard"}
                                                            </button>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                disabled={busyKey === `reactivate-${user.id}`}
                                                                onClick={() => handleReactivateUser(user)}
                                                                className={secondaryBtn}
                                                            >
                                                                {busyKey === `reactivate-${user.id}` ? "Reactivating…" : "Reactivate"}
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {filteredUsers.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="py-6 text-center text-sm text-[#506358]">
                                                {loading ? "Loading accounts…" : showingTeachers ? "No teacher accounts match your filters." : "No user accounts match your filters."}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Student records */}
            {tab === "students" && (
                <div className="rounded-2xl border border-[#dfe7e1] bg-white p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold text-[#142d23]">Student Academic Records</h2>
                            <p className="text-xs text-[#506358]">
                                Edit student details, unlink user accounts, or remove offboarded student records.
                            </p>
                        </div>
                        <input
                            type="search"
                            value={studentQuery}
                            onChange={(e) => setStudentQuery(e.target.value)}
                            placeholder="Search name, roll number, dept…"
                            aria-label="Search student records"
                            className="rounded-lg border border-[#cfd9d2] px-3 py-1.5 text-sm text-[#142d23] focus-visible:outline-2 focus-visible:outline-[#124a39]"
                        />
                    </div>

                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm">
                            <thead>
                                <tr className="border-b border-[#e8ede9] text-xs font-semibold text-[#506358]">
                                    <th className="py-2.5 pr-4">ID</th>
                                    <th className="py-2.5 pr-4">Student</th>
                                    <th className="py-2.5 pr-4">Department</th>
                                    <th className="py-2.5 pr-4">Roll Number</th>
                                    <th className="py-2.5 pr-4">Account Link</th>
                                    <th className="py-2.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#e8ede9]">
                                {filteredStudents.map((student) => {
                                    const isUnlinked = unlinkedStudentIds.has(student.id);
                                    return (
                                        <tr key={student.id}>
                                            <td className="py-3 pr-4 font-mono text-xs text-[#506358]">#{student.id}</td>
                                            <td className="py-3 pr-4 font-semibold text-[#142d23]">{student.name}</td>
                                            <td className="py-3 pr-4 text-[#506358]">{student.department}</td>
                                            <td className="py-3 pr-4 font-medium text-[#142d23]">{student.rollNumber}</td>
                                            <td className="py-3 pr-4">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                        isUnlinked
                                                            ? "bg-amber-50 text-amber-800"
                                                            : "bg-[#e1f2e8] text-[#18583b]"
                                                    }`}
                                                >
                                                    {isUnlinked ? "Unlinked" : "Linked"}
                                                </span>
                                            </td>
                                            <td className="py-3 text-right">
                                                <div className="inline-flex flex-wrap justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            clearMessages();
                                                            setEditingStudent({ ...student });
                                                        }}
                                                        className={secondaryBtn}
                                                    >
                                                        Edit
                                                    </button>
                                                    {!isUnlinked && (
                                                        <button
                                                            type="button"
                                                            disabled={busyKey === `unlink-student-${student.id}`}
                                                            onClick={() => handleUnlinkStudentRecord(student)}
                                                            className={secondaryBtn}
                                                        >
                                                            Unlink
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        disabled={busyKey === `delete-student-${student.id}`}
                                                        onClick={() => handleDeleteStudentRecord(student)}
                                                        className={dangerBtn}
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {filteredStudents.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="py-6 text-center text-sm text-[#506358]">
                                            No student records match your search.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* MODAL: EDIT ROLES */}
            {editingRolesUser && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true">
                    <form onSubmit={handleSaveRoles} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <h3 className="text-lg font-bold text-[#142d23]">
                            Assign Roles — {editingRolesUser.username}
                        </h3>
                        <p className="mt-1 text-xs text-[#506358]">
                            Select at least one role. Removing STUDENT requires unlinking any academic record first.
                        </p>
                        <div className="mt-4 space-y-2">
                            {availableRoleNames.map((roleName) => (
                                <label
                                    key={roleName}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#dfe7e1] px-3.5 py-2.5 text-sm font-semibold text-[#142d23] hover:bg-[#f4f6f2]"
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedRoles.includes(roleName)}
                                        onChange={() => toggleRoleSelection(roleName)}
                                        className="size-4 accent-[#124a39]"
                                    />
                                    <span>{roleName}</span>
                                </label>
                            ))}
                        </div>
                        <div className="mt-6 flex justify-end gap-2">
                            <button type="button" onClick={() => setEditingRolesUser(null)} className={secondaryBtn}>
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={selectedRoles.length === 0 || busyKey === `roles-${editingRolesUser.id}`}
                                className={primaryBtn}
                            >
                                {busyKey === `roles-${editingRolesUser.id}` ? "Saving…" : "Save roles"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* MODAL: OFFBOARD USER */}
            {offboardTarget && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <h3 className="text-lg font-bold text-[#142d23]">
                            Offboard &ldquo;{offboardTarget.username}&rdquo;
                        </h3>
                        <p className="mt-2 text-sm text-[#506358]">
                            {hasRole(offboardTarget, "STUDENT")
                                ? "Disabling blocks sign-in. You can also unlink an attached academic record."
                                : "Disabling blocks sign-in and ends the account’s access to the portal."}
                        </p>
                        <div className="mt-6 flex flex-wrap justify-end gap-2">
                            <button type="button" onClick={() => setOffboardTarget(null)} className={secondaryBtn}>
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={busyKey === `offboard-${offboardTarget.id}`}
                                onClick={() => handleOffboardConfirm(false)}
                                className={secondaryBtn}
                            >
                                {busyKey === `offboard-${offboardTarget.id}` ? "Offboarding…" : hasRole(offboardTarget, "STUDENT") ? "Disable login only" : "Disable account"}
                            </button>
                            {hasRole(offboardTarget, "STUDENT") && (
                                <button
                                    type="button"
                                    disabled={busyKey === `offboard-${offboardTarget.id}`}
                                    onClick={() => handleOffboardConfirm(true)}
                                    className={dangerBtn}
                                >
                                    Unlink &amp; disable account
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: EDIT STUDENT */}
            {editingStudent && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true">
                    <form onSubmit={handleSaveStudentEdit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <h3 className="text-lg font-bold text-[#142d23]">Edit Student #{editingStudent.id}</h3>
                        <div className="mt-4 space-y-3">
                            <div>
                                <label htmlFor="edit-student-name" className="block text-xs font-semibold text-[#142d23]">
                                    Full Name
                                </label>
                                <input
                                    id="edit-student-name"
                                    type="text"
                                    required
                                    value={editingStudent.name}
                                    onChange={(e) => setEditingStudent((p) => ({ ...p, name: e.target.value }))}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label htmlFor="edit-student-dept" className="block text-xs font-semibold text-[#142d23]">
                                    Department
                                </label>
                                <input
                                    id="edit-student-dept"
                                    type="text"
                                    required
                                    value={editingStudent.department}
                                    onChange={(e) => setEditingStudent((p) => ({ ...p, department: e.target.value }))}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label htmlFor="edit-student-roll" className="block text-xs font-semibold text-[#142d23]">
                                    Roll Number
                                </label>
                                <input
                                    id="edit-student-roll"
                                    type="text"
                                    required
                                    value={editingStudent.rollNumber}
                                    onChange={(e) => setEditingStudent((p) => ({ ...p, rollNumber: e.target.value }))}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end gap-2">
                            <button type="button" onClick={() => setEditingStudent(null)} className={secondaryBtn}>
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={busyKey === `edit-student-${editingStudent.id}`}
                                className={primaryBtn}
                            >
                                {busyKey === `edit-student-${editingStudent.id}` ? "Saving…" : "Save changes"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </section>
    );
}

export default AdminDashboard;
