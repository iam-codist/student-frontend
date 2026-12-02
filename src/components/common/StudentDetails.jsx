export default function StudentDetails({ student }) {
    return (
        <article className="student-card">
            <h3>{student.name}</h3>
            <dl>
                <dt>Department</dt>
                <dd>{student.department}</dd>
                <dt>Roll number</dt>
                <dd>{student.rollNumber}</dd>
            </dl>
        </article>
    );
}
