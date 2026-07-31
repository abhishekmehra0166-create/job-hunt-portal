import { Link } from 'react-router-dom';

const UnauthorizedPage = () => (
  <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
    <p className="text-7xl font-bold text-danger-500">403</p>
    <h1 className="mt-4 text-2xl font-semibold text-gray-900 dark:text-gray-100">
      Access denied
    </h1>
    <p className="mt-2 max-w-md text-gray-500 dark:text-gray-400">
      You don't have permission to view this page.
    </p>
    <Link to="/" className="btn-primary mt-6">
      Back to Home
    </Link>
  </div>
);

export default UnauthorizedPage;
