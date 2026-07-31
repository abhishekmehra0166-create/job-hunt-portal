import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
        <div>
          <p className="text-lg font-bold text-brand-600">Job Hunt</p>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Connecting great talent with great companies.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">For Candidates</p>
          <ul className="mt-3 space-y-2 text-sm text-gray-500 dark:text-gray-400">
            <li><Link to="/jobs" className="hover:text-brand-600">Browse Jobs</Link></li>
            <li><Link to="/register" className="hover:text-brand-600">Create Account</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">For Recruiters</p>
          <ul className="mt-3 space-y-2 text-sm text-gray-500 dark:text-gray-400">
            <li><Link to="/recruiter/register" className="hover:text-brand-600">Post a Job</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Company</p>
          <ul className="mt-3 space-y-2 text-sm text-gray-500 dark:text-gray-400">
            <li><Link to="/about" className="hover:text-brand-600">About</Link></li>
            <li><Link to="/contact" className="hover:text-brand-600">Contact</Link></li>
            <li><Link to="/faq" className="hover:text-brand-600">FAQ</Link></li>
          </ul>
        </div>
      </div>
      <p className="mt-10 border-t border-gray-100 pt-6 text-center text-xs text-gray-400 dark:border-gray-800">
        © {new Date().getFullYear()} Job Hunt. All rights reserved.
      </p>
    </div>
  </footer>
);

export default Footer;
