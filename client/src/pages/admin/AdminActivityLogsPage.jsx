import { useEffect, useState } from 'react';
import adminService from '../../services/adminService';
import Skeleton from '../../components/ui/Skeleton';

const formatLabel = (s) => s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const AdminActivityLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getActivityLogs().then(({ data }) => setLogs(data.data)).catch(() => setLogs([])).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Activity Logs</h1>
      {loading ? (
        <div className="mt-6 space-y-2">{[...Array(8)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
      ) : (
        <div className="mt-6 space-y-2">
          {logs.map((log) => (
            <div key={log._id} className="card flex items-center justify-between p-3 text-sm">
              <div>
                <span className="font-medium text-gray-900 dark:text-white">{formatLabel(log.action)}</span>
                <span className="ml-2 text-gray-500 dark:text-gray-400">{log.description}</span>
              </div>
              <div className="text-right text-xs text-gray-400">
                <p>{log.performedBy?.email}</p>
                <p>{new Date(log.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminActivityLogsPage;
