import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2, XCircle } from 'lucide-react';
import adminService from '../../services/adminService';
import Skeleton from '../../components/ui/Skeleton';
import Badge from '../../components/ui/Badge';

const statusColor = { draft: 'gray', active: 'success', paused: 'warning', archived: 'gray', closed: 'danger', expired: 'danger' };

const AdminJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const { data } = await adminService.getAllJobs();
      setJobs(data.data);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleClose = async (id) => {
    try {
      await adminService.closeJob(id);
      toast.success('Job closed.');
      fetchJobs();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to close job.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this job permanently?')) return;
    try {
      await adminService.deleteJob(id);
      toast.success('Job deleted.');
      fetchJobs();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete job.');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Jobs</h1>
      {loading ? (
        <div className="mt-6 space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
      ) : (
        <div className="mt-6 space-y-3">
          {jobs.map((job) => (
            <div key={job._id} className="card flex items-center justify-between p-4">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{job.title}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{job.company?.name} · {job.recruiter?.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge color={statusColor[job.status]}>{job.status}</Badge>
                <button onClick={() => handleClose(job._id)} className="rounded-lg p-1.5 text-warning-500 hover:bg-warning-50 dark:hover:bg-warning-500/10"><XCircle className="h-4 w-4" /></button>
                <button onClick={() => handleDelete(job._id)} className="rounded-lg p-1.5 text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-500/10"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminJobsPage;
