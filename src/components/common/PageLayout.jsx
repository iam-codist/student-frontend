export default function PageLayout({ title, signedIn = false, accountAction, children }) {
    return (
        <main className="page">
            <header className="page-header">
                <h1>{title}</h1>
                {signedIn && (
                    <nav className="page-actions" aria-label="Dashboard actions">
                        {accountAction}
                        <a href="/logout">Sign out</a>
                    </nav>
                )}
            </header>
            {children}
        </main>
    );
}
