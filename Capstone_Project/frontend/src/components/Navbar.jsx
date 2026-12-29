import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Building2,
  Bell,
  Menu,
  X,
  PlusCircle,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  MessageSquare,
  CalendarClock,
  ListChecks,
  Users,
  CheckCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatDateTime } from '../utils/format';

export default function Navbar() {
  const { user, isAuthenticated, logout, unreadCount, setUnreadCount, getDashboardPath } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [regOpen, setRegOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const notifRef = useRef(null);
  const menuRef = useRef(null);
  const regRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setMenuOpen(false);
    setRegOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
      if (regRef.current && !regRef.current.contains(e.target)) setRegOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const openNotifications = async () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next) {
      setLoadingNotifs(true);
      try {
        const res = await api.get('/notifications?limit=15');
        setNotifications(res.data.data || []);
        setUnreadCount(res.data.unreadCount || 0);
      } catch {
        // silent
      } finally {
        setLoadingNotifs(false);
      }
    }
  };

  const markRead = async (n) => {
    if (!n.isRead) {
      try {
        await api.patch(`/notifications/${n._id}/read`);
        setNotifications((prev) => prev.map((item) => (item._id === n._id ? { ...item, isRead: true } : item)));
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {}
    }
    if (n.link) {
      setNotifOpen(false);
      navigate(n.link);
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((i) => ({ ...i, isRead: true })));
      setUnreadCount(0);
    } catch {}
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinkClass = (path) =>
    `text-sm font-medium transition ${
      location.pathname === path ? 'text-brand-400' : 'text-slate-100 hover:text-brand-300'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-navy-800 bg-navy-900 text-white shadow-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 shadow">
            <Building2 className="h-5 w-5 text-white" />
          </div>
          <div className="leading-tight">
            <span className="text-lg font-extrabold tracking-tight text-white">
              Estate<span className="text-brand-400">Hub</span>
            </span>
            <p className="hidden text-[10px] font-medium uppercase tracking-widest text-slate-300 sm:block">
              Property Management
            </p>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link to="/" className={navLinkClass('/')}>Home</Link>
          <Link to="/buy" className={navLinkClass('/buy')}>Buy</Link>
          <Link to="/rent" className={navLinkClass('/rent')}>Rent</Link>
          <Link to="/properties" className={navLinkClass('/properties')}>Search</Link>
          {isAuthenticated && user.role === 'admin' && (
            <Link to="/admin/dashboard" className={navLinkClass('/admin/dashboard')}>Admin</Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <Link
            to={
              !isAuthenticated
                ? '/register/agent'
                : user.role === 'agent' || user.role === 'admin'
                ? '/agent/properties/new'
                : '/properties'
            }
            className="hidden items-center gap-1.5 rounded-lg bg-brand-500 px-3.5 py-2 text-xs font-semibold text-white shadow transition hover:bg-brand-600 sm:inline-flex"
          >
            <PlusCircle className="h-4 w-4" />
            Post Property
          </Link>

          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="hidden rounded-lg border border-white/25 px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-white/10 sm:inline-flex"
              >
                Login
              </Link>
              <div className="relative hidden sm:block" ref={regRef}>
                <button
                  onClick={() => setRegOpen((o) => !o)}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-3.5 py-1.5 text-sm font-semibold text-navy-900 transition hover:bg-slate-100"
                >
                  Register <ChevronDown className="h-4 w-4" />
                </button>
                {regOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white py-2 text-slate-800 shadow-xl">
                    <Link to="/register/customer" className="block px-4 py-2.5 text-sm hover:bg-navy-50">
                      <p className="font-semibold text-navy-900">Customer Signup</p>
                      <p className="text-xs text-slate-500">Search, enquire & book visits</p>
                    </Link>
                    <Link to="/register/agent" className="block px-4 py-2.5 text-sm hover:bg-navy-50">
                      <p className="font-semibold text-navy-900">Agent / Owner Signup</p>
                      <p className="text-xs text-slate-500">List & manage properties</p>
                    </Link>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Notifications */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={openNotifications}
                  className="relative rounded-lg p-2 text-slate-200 transition hover:bg-white/10 hover:text-white"
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute right-1 top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-800 shadow-2xl sm:w-96">
                    <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3">
                      <h3 className="text-sm font-bold text-navy-900">Notifications</h3>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllRead}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
                        >
                          <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
                      {loadingNotifs ? (
                        <p className="p-6 text-center text-sm text-slate-500">Loading...</p>
                      ) : notifications.length === 0 ? (
                        <p className="p-6 text-center text-sm text-slate-500">No notifications yet.</p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n._id}
                            onClick={() => markRead(n)}
                            className={`w-full px-4 py-3 text-left transition hover:bg-slate-50 ${
                              !n.isRead ? 'bg-brand-50/40' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-semibold text-navy-900">{n.title}</p>
                              {!n.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
                            </div>
                            <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{n.message}</p>
                            <p className="mt-1 text-[11px] text-slate-400">{formatDateTime(n.createdAt)}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Dropdown */}
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-sm font-medium text-white transition hover:bg-white/20"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-xs font-bold uppercase">
                    {user.name?.charAt(0) || 'U'}
                  </span>
                  <span className="hidden max-w-[110px] truncate lg:inline">{user.name}</span>
                  <ChevronDown className="h-4 w-4" />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white py-2 text-slate-800 shadow-2xl">
                    <div className="border-b border-slate-100 px-4 py-2.5">
                      <p className="truncate text-sm font-bold text-navy-900">{user.name}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                      <span className="mt-1 inline-block rounded bg-navy-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-navy-800">
                        {user.role}
                      </span>
                    </div>
                    <Link
                      to={getDashboardPath()}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-navy-50"
                    >
                      <LayoutDashboard className="h-4 w-4 text-navy-700" /> Dashboard
                    </Link>
                    {(user.role === 'agent' || user.role === 'admin') && (
                      <>
                        <Link
                          to="/agent/listings"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-navy-50"
                        >
                          <ListChecks className="h-4 w-4 text-navy-700" /> My Property Listings
                        </Link>
                        <Link
                          to="/agent/properties/new"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-navy-50"
                        >
                          <PlusCircle className="h-4 w-4 text-brand-500" /> Add Property
                        </Link>
                      </>
                    )}
                    <Link to="/enquiries" className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-navy-50">
                      <MessageSquare className="h-4 w-4 text-navy-700" /> Property Enquiries
                    </Link>
                    <Link to="/visits" className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-navy-50">
                      <CalendarClock className="h-4 w-4 text-navy-700" /> My Scheduled Visits
                    </Link>
                    {user.role === 'admin' && (
                      <>
                        <Link to="/admin/users" className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-navy-50">
                          <Users className="h-4 w-4 text-navy-700" /> User Management
                        </Link>
                        <Link
                          to="/admin/properties"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-navy-50"
                        >
                          <Building2 className="h-4 w-4 text-navy-700" /> Property Management
                        </Link>
                      </>
                    )}
                    <div className="mt-1 border-t border-slate-100 pt-1">
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-lg p-2 text-slate-200 hover:bg-white/10 md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-navy-800 bg-navy-950 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <Link to="/" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-white/10">Home</Link>
            <Link to="/buy" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-white/10">Buy Properties</Link>
            <Link to="/rent" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-white/10">Rent Properties</Link>
            <Link to="/properties" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-white/10">Property Search</Link>
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-white/10">Login</Link>
                <Link to="/register/customer" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-white/10">
                  Register as Customer
                </Link>
                <Link to="/register/agent" className="rounded-lg bg-brand-500 px-3 py-2 text-center text-sm font-semibold text-white">
                  Register as Agent / Post Property
                </Link>
              </>
            ) : (
              <>
                <Link to={getDashboardPath()} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-white/10">
                  Dashboard
                </Link>
                <Link to="/enquiries" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-white/10">
                  Enquiries
                </Link>
                <Link to="/visits" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-white/10">
                  My Scheduled Visits
                </Link>
                {(user.role === 'agent' || user.role === 'admin') && (
                  <Link
                    to="/agent/properties/new"
                    className="rounded-lg bg-brand-500 px-3 py-2 text-center text-sm font-semibold text-white"
                  >
                    + Post Property
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
