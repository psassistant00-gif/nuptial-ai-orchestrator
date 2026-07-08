import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/dashboard',     label: 'Dashboard' },
  { to: '/guests',        label: 'Guest Intelligence' },
  { to: '/analytics',     label: 'Analytics' },
  { to: '/follow-ups',    label: 'Follow-ups' },
  { to: '/vendors',       label: 'Vendor Command' },
  { to: '/rsvp-assistant',label: 'RSVP Assistant' },
  { to: '/control-tower', label: 'Control Tower' },
];

export default function Nav() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  return (
    <nav className="bg-gray-950 border-b border-yellow-600/20 px-6 py-3 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-6">
        <span className="font-serif text-yellow-500 font-bold text-lg tracking-wide">PSPL Wedding OS</span>
        <div className="hidden md:flex items-center gap-1">
          {links.map(l => (
            <Link
              key={l.to}
              to={l.to}
              className={`px-3 py-1.5 rounded text-sm transition-colors ${
                pathname === l.to
                  ? 'bg-yellow-600/20 text-yellow-400 font-medium'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-gray-400 text-sm hidden md:block">{user?.name}</span>
        <button
          onClick={logout}
          className="text-sm text-gray-400 hover:text-red-400 transition-colors px-3 py-1.5 rounded border border-gray-700 hover:border-red-400/50"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
