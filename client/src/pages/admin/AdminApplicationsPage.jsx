import { useEffect, useState } from 'react';
import adminService from '../../services/adminService';
import Skeleton from '../../components/ui/Skeleton';
import Badge from '../../components/ui/Badge';

const statusColor = {
  applied: 'gray', viewed: 'brand', under_review: 'warning', shortlisted: 'brand',
  interview_scheduled: 'warning', interview_completed: 'warning', selected: 'success',
  rejected: 'danger', withdrawn: 'gray',
};
const formatLabel = (s) => s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const AdminApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getAllApplications().then(({ data }) => setApplications(data.data)).catch(() => setApplications([])).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">All Applications</h1>
      {loading ? (
        <div className="mt-6 space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-500 dark:bg-gray-900 dark:text-gray-400">
              <tr>
                <th className="px-4 py-3">Candidate</th>
                <th className="px-4 py-3">Job</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {applications.map((app) => (
                <tr key={app._id} className="bg-white dark:bg-gray-900">
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{app.candidate?.name}</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{app.job?.title}</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{app.company?.name}</td>
                  <td className="px-4 py-3"><Badge color={statusColor[app.status]}>{formatLabel(app.status)}</Badge></td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{new Date(app.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminApplicationsPage;
