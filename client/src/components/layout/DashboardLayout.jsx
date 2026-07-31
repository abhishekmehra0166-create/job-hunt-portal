import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, User, FileText, Bookmark, Bell, Settings, Building2,
  Briefcase, Users, BarChart3, ClipboardList, MessageSquare, HelpCircle,
  Megaphone, ShieldCheck, LogOut, Menu, Sun, Moon,
} from 'lucide-react';
import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { logout } from '../../features/auth/authSlice';
import { toggleTheme } from '../../features/ui/uiSlice';
import { ROLES } from '../../utils/roles';

const navByRole = {
  [ROLES.CANDIDATE]: [
    { to: '/candidate/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/candidate/profile', label: 'Profile', icon: User },
    { to: '/candidate/applications', label: 'Applications', icon: FileText },
    { to: '/candidate/saved-jobs', label: 'Saved Jobs', icon: Bookmark },
    { to: '/candidate/notifications', label: 'Notifications', icon: Bell },
    { to: '/candidate/settings', label: 'Settings', icon: Settings },
  ],
  [ROLES.RECRUITER]: [
    { to: '/recruiter/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/recruiter/company', label: 'Company', icon: Building2 },
    { to: '/recruiter/jobs', label: 'Jobs', icon: Briefcase },
    { to: '/recruiter/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/recruiter/notifications', label: 'Notifications', icon: Bell },
    { to: '/recruiter/settings', label: 'Settings', icon: Settings },
  ],
  [ROLES.SUPER_ADMIN]: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/recruiters', label: 'Recruiters', icon: Users },
    { to: '/admin/companies', label: 'Companies', icon: Building2 },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/jobs', label: 'Jobs', icon: Briefcase },
    { to: '/admin/applications', label: 'Applications', icon: ClipboardList },
    { to: '/admin/activity-logs', label: 'Activity Logs', icon: ShieldCheck },
    { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquare },
    { to: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
    { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/admin/contact-messages', label: 'Contact Messages', icon: MessageSquare },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
};

const DashboardLayout = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const { theme } = useAppSelector((state) => state.ui);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = navByRole[user?.role] || [];

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* ---------------- Sidebar ---------------- */}
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 transform border-r border-gray-200 bg-white transition-transform dark:border-gray-800 dark:bg-gray-900 lg:static lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center gap-2 border-b border-gray-100 px-6 dark:border-gray-800">
          <Briefcase className="h-6 w-6 text-brand-600" />
          <span className="text-lg font-bold text-brand-600">Job Hunt</span>
        </div>
        <nav className="space-y-1 p-4">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300'
                    : 'text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* ---------------- Main ---------------- */}
      <div className="flex flex-1 flex-col lg:pl-0">
        <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 dark:border-gray-800 dark:bg-gray-900 sm:px-6">
          <button className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden" onClick={() => setMobileOpen((v) => !v)}>
            <Menu className="h-5 w-5" />
          </button>
          <div className="ml-auto flex items-center gap-3">
            <button onClick={() => dispatch(toggleTheme())} className="rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800">
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <span className="hidden text-sm text-gray-600 dark:text-gray-300 sm:inline">{user?.name}</span>
            <button onClick={handleLogout} className="btn-secondary !px-3 !py-2">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
