import { Link, useNavigate } from 'react-router-dom';
import { Moon, Sun, Briefcase } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { toggleTheme } from '../../features/ui/uiSlice';
import { logout } from '../../features/auth/authSlice';
import { ROLES } from '../../utils/roles';

const dashboardPathForRole = {
  [ROLES.CANDIDATE]: '/candidate/dashboard',
  [ROLES.RECRUITER]: '/recruiter/dashboard',
  [ROLES.SUPER_ADMIN]: '/admin/dashboard',
};

const Navbar = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { theme } = useAppSelector((state) => state.ui);
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur dark:border-gray-800 dark:bg-gray-950/90">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-brand-600">
          <Briefcase className="h-6 w-6" />
          Job Hunt
        </Link>

        <div className="hidden items-center gap-6 text-sm font-medium text-gray-600 dark:text-gray-300 md:flex">
          <Link to="/jobs" className="hover:text-brand-600">Find Jobs</Link>
          <Link to="/companies" className="hover:text-brand-600">Companies</Link>
          <Link to="/about" className="hover:text-brand-600">About</Link>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => dispatch(toggleTheme())}
            className="rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to={dashboardPathForRole[user?.role] || '/'}
                className="btn-secondary hidden sm:inline-flex"
              >
                Dashboard
              </Link>
              <button type="button" onClick={handleLogout} className="btn-primary">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">Log In</Link>
              <Link to="/register" className="btn-primary hidden sm:inline-flex">Sign Up</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
