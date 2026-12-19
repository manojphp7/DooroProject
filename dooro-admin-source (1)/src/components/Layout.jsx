import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Archive, CircleHelp, Home, LogOut, Menu, Search, X } from 'lucide-react';
import { useAuth } from '../auth';
import { cx } from './ui';
import { initial } from '../utils';

const nav = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/users', label: 'Users', icon: Archive },
  { to: '/policies', label: 'Policies', icon: Archive },
  { to: '/claims', label: 'Claims', icon: Archive },
  { to: '/faq', label: 'FAQs', icon: CircleHelp },
];

function Sidebar({ onClose }) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between px-6">
        <span className="text-xl font-bold text-gray-950">Dooro</span>
        {onClose && (
          <button onClick={onClose} className="rounded-lg p-1 text-gray-500 hover:bg-gray-100 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      <nav className="mt-6 space-y-1 px-3">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cx(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                isActive ? 'bg-gray-100 text-brand-700' : 'text-gray-700 hover:bg-gray-50'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={cx('h-5 w-5', isActive ? 'text-brand-600' : 'text-gray-400')} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState('');

  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [location.pathname]);

  const submit = (e) => {
    e.preventDefault();
    const seg = location.pathname.split('/')[1];
    const section = ['users', 'policies', 'claims'].includes(seg) ? seg : 'users';
    navigate(`/${section}?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-gray-200 lg:block">
        <Sidebar />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] shadow-xl">
            <Sidebar onClose={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-gray-200 bg-white px-4 sm:px-6">
          <button onClick={() => setOpen(true)} className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100 lg:hidden">
            <Menu className="h-6 w-6" />
          </button>

          <form onSubmit={submit} className="relative max-w-md flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search"
              className="block w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </form>

          <div className="relative ml-auto">
            <button
              onClick={() => setMenu((m) => !m)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-950 text-sm font-semibold text-white"
            >
              {initial(user?.name)}
            </button>
            {menu && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
                <div className="px-3 py-2">
                  <p className="truncate text-sm font-semibold text-gray-900">{user?.name}</p>
                  <p className="truncate text-xs text-gray-500">{user?.email}</p>
                </div>
                <button
                  onClick={logout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
