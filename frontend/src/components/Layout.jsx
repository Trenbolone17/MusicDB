import { Link, Outlet } from 'react-router';
import NavBar from './NavBar.jsx';

export default function Layout() {
  return (
    // Column layout with a growing <main>, so the footer sits at the bottom even on short pages.
    <div className="flex min-h-dvh flex-col">
      <NavBar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto w-full max-w-5xl px-4 py-4 text-sm text-muted">
          <Link to="/about" className="hover:text-fg">
            About us
          </Link>
        </div>
      </footer>
    </div>
  );
}
