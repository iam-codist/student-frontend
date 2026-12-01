function StudentDetails({ name, department, rollNumber }) {
    return (
        <article className="h-full rounded-2xl border border-[#dfe7e1] bg-white p-5 shadow-sm shadow-[#193d28]/5 sm:p-6">
            <div className="flex min-w-0 items-center gap-3.5">
                <span aria-hidden="true" className="student-avatar grid size-12 shrink-0 place-items-center rounded-xl text-lg font-bold">
                    {name.trim().slice(0, 1).toUpperCase()}
                </span>
                <h2 className="min-w-0 text-xl leading-tight font-bold tracking-tight wrap-break-word text-[#142d23]">{name}</h2>
            </div>

            <dl className="mt-5 space-y-3 border-t border-[#e8ede9] pt-4 text-sm">
                <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-2">
                    <dt className="text-[#506358]">Department</dt>
                    <dd className="font-semibold wrap-break-word">{department}</dd>
                </div>
                <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-2">
                    <dt className="text-[#506358]">Roll number</dt>
                    <dd className="font-semibold wrap-break-word">{rollNumber}</dd>
                </div>
            </dl>
        </article>
    );
}

export default StudentDetails;
