import { useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AUTH_ENABLED } from '../app/config';
import { useAppDispatch } from '../app/hooks';
import { logout } from '../features/auth/authSlice';
import { logoutUser } from '../services/jwtSession';
import { api } from '../services/api';
import { clearCachedUser } from '../services/jwtSession';
import { BankIcon, MenuIcon } from './ui/Icons';

const navItems = [
  { label: 'Dashboard', path: '/app/dashboard' },
  { label: 'Beneficiaries', path: '/app/beneficiaries' },
  { label: 'Transfer', path: '/app/transfer' },
  { label: 'Profile', path: '/app/profile' },
];

const navStyles = 'rounded-md px-3 py-2 text-left text-sm font-medium hover:bg-white/10';

export function Layout({ children }: { children?: ReactNode }) {
  const navigate = useNavigate();
  // Login lands on /app, which shows the dashboard.
  const atAppRoot = useLocation().pathname === '/app';
  const dispatch = useAppDispatch();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    clearCachedUser();
    // Drops cached account data so the next user cannot see it.
    dispatch(api.util.resetApiState());
    navigate('/login');
    logoutUser(navigate);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-brand-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4 py-3">
          <Link to="/app/dashboard" className="flex items-center gap-2 text-xl font-bold">
            <BankIcon className="size-6" />
            My Bank
          </Link>

          <button
            type="button"
            className="rounded-md p-2 hover:bg-white/10 sm:hidden"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <MenuIcon className="size-6" />
          </button>

          <nav
            className={`${menuOpen ? 'flex' : 'hidden'} w-full flex-col gap-1 pt-2 sm:flex sm:w-auto sm:flex-row sm:pt-0`}
          >
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => {
                  const current = isActive || (atAppRoot && item.path === '/app/dashboard');
                  return `${navStyles} ${current ? 'bg-white/15' : ''}`;
                }}
              >
                {item.label}
              </NavLink>
            ))}
            {AUTH_ENABLED && (
              <button type="button" onClick={handleLogout} className={navStyles}>
                Logout
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {children ?? <Outlet />}
      </main>
    </div>
  );
}
