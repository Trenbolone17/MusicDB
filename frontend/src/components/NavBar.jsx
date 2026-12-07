import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthProvider.jsx';
import SearchIcon from './SearchIcon.jsx';
import SiteName from './SiteName.jsx';

const links = [
  { to: '/top/songs', label: 'Top Songs' },
  { to: '/top/albums', label: 'Top Albums' },
  { to: '/top/artists', label: 'Top Artists' },
  { to: '/featured', label: 'Featured' },
  { to: '/search', label: 'Search', icon: true },
];

const linkClass = ({ isActive }) => (isActive ? 'text-accent' : 'text-muted hover:text-fg');

function AccountLinks() {
  const { status, user, logout } = useAuth();

  // Show nothing until the session check answers, so signed-in users don't see "Log in" flash.
  if (status === 'loading') return null;

  if (status === 'authenticated') return <AccountMenu user={user} logout={logout} />;

  return (
    <>
      <NavLink to="/login" className={linkClass}>
        Log in
      </NavLink>
      <NavLink to="/signup" className={linkClass}>
        Sign up
      </NavLink>
    </>
  );
}

const menuItemClass = 'block w-full cursor-pointer px-4 py-2 text-left text-muted hover:bg-surface hover:text-fg';

// Only the account name shows in the nav; clicking it opens the profile. Hovering it (or
// tabbing to it) drops down a menu. Touch screens can't hover, so the profile page has its
// own Settings and Log out links.
function AccountMenu({ user, logout }) {
  const navigate = useNavigate();

  async function switchAccount() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="group relative">
      <NavLink to={`/u/${user.username}`} className={linkClass}>
        {user.username}
      </NavLink>
      {/* The top padding bridges the gap below the name, so moving the pointer down onto the
          menu doesn't close it. */}
      <div className="invisible absolute top-full right-0 z-10 pt-2 group-focus-within:visible group-hover:visible">
        <ul className="w-56 border border-line bg-bg py-1">
          {user.isAdmin && (
            <li>
              <Link to="/admin" className={menuItemClass}>
                Admin
              </Link>
            </li>
          )}
          <li>
            <button type="button" onClick={logout} className={menuItemClass}>
              Log out
            </button>
          </li>
          <li>
            <button type="button" onClick={switchAccount} className={menuItemClass}>
              Log in with another account
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
}

export default function NavBar() {
  return (
    <header className="border-b border-line">
      {/* On phones the links drop to their own full-width row below the site name. */}
      <nav className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link to="/" className="font-semibold text-fg">
          <SiteName />
        </Link>

        <ul className="order-last flex w-full flex-wrap gap-x-4 gap-y-1 text-sm sm:order-none sm:w-auto">
          {links.map(({ to, label, icon }) => (
            <li key={to}>
              <NavLink to={to} className={linkClass}>
                <span className="inline-flex items-center gap-1.5">
                  {icon && <SearchIcon className="size-3.5" />}
                  {label}
                </span>
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex gap-4 text-sm">
          <AccountLinks />
        </div>
      </nav>
    </header>
  );
}
