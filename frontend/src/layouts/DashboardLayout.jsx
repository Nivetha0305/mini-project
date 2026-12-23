import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Smartphone,
  Activity,
  Receipt,
  MessageSquareWarning,
  Bell,
  UserCircle,
  LogOut,
  Users,
  Layers,
  BarChart3,
  ScrollText,
  Menu,
  X,
  Radio,
  ShieldCheck,
  CreditCard,
  Ellipsis,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const customerNav = [
  { label: 'Dashboard', to: '/customer/dashboard', icon: LayoutDashboard },
  { label: 'My Plans', to: '/customer/plans', icon: Smartphone },
  { label: 'Usage Details', to: '/customer/usage', icon: Activity },
  { label: 'Bills & Payments', to: '/customer/billing', icon: Receipt },
  { label: 'Complaints', to: '/customer/complaints', icon: MessageSquareWarning },
  { label: 'Notifications', to: '/customer/notifications', icon: Bell },
  { label: 'My Profile', to: '/customer/profile', icon: UserCircle },
];

const adminNav = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Manage Customers', to: '/admin/customers', icon: Users },
  { label: 'Manage Plans', to: '/admin/plans', icon: Smartphone },
  { label: 'Subscriptions', to: '/admin/subscriptions', icon: Layers },
  { label: 'Bills & Payments', to: '/admin/billing', icon: Receipt },
  { label: 'Complaints', to: '/admin/complaints', icon: MessageSquareWarning },
  { label: 'Notifications', to: '/admin/notifications', icon: Bell },
  { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
  { label: 'Activity Logs', to: '/admin/logs', icon: ScrollText },
];

export default function DashboardLayout({ role = 'customer' }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const navItems = role === 'admin' ? adminNav : customerNav;

  useEffect(() => {
    if (role === 'customer') {
      api
        .get('/notifications/my')
        .then((res) => setUnreadCount(res.data.unreadCount || 0))
        .catch(() => {});
    }
  }, [role, location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const currentItem = navItems.find((item) => location.pathname.startsWith(item.to));

  return (
    <div className="min-h-screen min-h-dvh flex bg-[#f4f7fc]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Navy-blue Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[260px] bg-[#0B0F14] text-white flex flex-col transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:h-dvh lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-[72px] px-5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1769FF] to-sky-400 flex items-center justify-center shadow-lg shadow-blue-950/20">
              <Radio className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[17px] font-extrabold tracking-tight block leading-none">
                Telecom<span className="text-sky-400">Pro</span>
              </span>
              <span className="mt-1.5 text-[9px] uppercase tracking-[0.18em] text-blue-200/70 font-semibold">
                {role === 'admin' ? 'Admin Portal' : '5G Self-Care'}
              </span>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-blue-200 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 pt-5 pb-2">
          <p className="px-2 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-200/50">
            {role === 'admin' ? 'Management' : 'Account'}
          </p>
        </div>
        <nav className="flex-1 px-3 pb-5 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-[10px] rounded-xl text-[13px] font-medium transition-all ${
                    isActive
                      ? 'bg-[#1769FF] text-white shadow-lg shadow-blue-950/30'
                      : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{item.label}</span>
                </div>
                {item.label === 'Notifications' && unreadCount > 0 && (
                  <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-red-500 text-white">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <div className="mb-2 flex items-center gap-3 rounded-xl bg-white/[0.06] px-3 py-2.5">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-xs font-bold text-white">
              {user?.customerName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{user?.customerName || 'User'}</p>
              <p className="truncate text-[10px] capitalize text-blue-200/60">{user?.role || role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-red-500/15 hover:text-red-200 transition"
          >
            <LogOut className="w-[18px] h-[18px]" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        <header className="h-16 lg:h-[72px] bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20 pt-[env(safe-area-inset-top)]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold text-[#102A56]">
              {currentItem?.label || 'TelecomPro'}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {role === 'customer' && (
              <button
                onClick={() => navigate('/customer/notifications')}
                className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-[#1769FF] transition"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
                )}
              </button>
            )}

            <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#102A56] to-[#1769FF] text-white flex items-center justify-center font-bold text-sm shadow-sm">
                {user?.customerName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold text-[#102A56] leading-tight">
                  {user?.customerName}
                </p>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  {role === 'admin' && <ShieldCheck className="w-3 h-3 text-[#1769FF]" />}
                  <span className="capitalize">{user?.role}</span>
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 xl:p-8 max-w-[1480px] w-full mx-auto app-page-enter">
          <Outlet />
        </main>
      </div>

      {role === 'customer' && (
        <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden">
          <div className="grid h-16 grid-cols-5">
            {[
              { label: 'Home', to: '/customer/dashboard', icon: LayoutDashboard },
              { label: 'Plans', to: '/customer/plans', icon: Smartphone },
              { label: 'Usage', to: '/customer/usage', icon: Activity },
              { label: 'Bills', to: '/customer/billing', icon: CreditCard },
              { label: 'More', to: '/customer/profile', icon: Ellipsis },
            ].map((item) => {
              const Icon = item.icon;
              const active = location.pathname.startsWith(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`flex min-w-0 flex-col items-center justify-center gap-1 text-[10px] font-semibold transition ${
                    active ? 'text-[#1769FF]' : 'text-slate-400'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? 'stroke-[2.5]' : ''}`} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
