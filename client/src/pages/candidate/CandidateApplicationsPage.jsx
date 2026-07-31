import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FileText } from 'lucide-react';
import applicationService from '../../services/applicationService';
import Skeleton from '../../components/ui/Skeleton';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';

const statusColor = {
  applied: 'gray', viewed: 'brand', under_review: 'warning', shortlisted: 'brand',
  interview_scheduled: 'warning', interview_completed: 'warning', selected: 'success',
  rejected: 'danger', withdrawn: 'gray',
};

const formatLabel = (s) => s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const CandidateApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const { data } = await applicationService.getMine();
      setApplications(data.data);
    } catch {
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApplications(); }, []);

  const handleWithdraw = async (id) => {
    if (!confirm('Withdraw this application?')) return;
    try {
      await applicationService.withdraw(id);
      toast.success('Application withdrawn.');
      fetchApplications();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to withdraw.');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Applications</h1>

      {loading ? (
        <div className="mt-6 space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : applications.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={FileText} title="No applications yet" description="Start applying to jobs to see them here." action={<Link to="/jobs" className="btn-primary">Browse Jobs</Link>} />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {applications.map((app) => (
            <div key={app._id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{app.job?.title}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{app.company?.name} · {app.job?.location}</p>
                  <p className="mt-1 text-xs text-gray-400">Applied {new Date(app.createdAt).toLocaleDateString()}</p>
                </div>
                <Badge color={statusColor[app.status]}>{formatLabel(app.status)}</Badge>
              </div>

              {app.status !== 'withdrawn' && app.status !== 'selected' && (
                <button onClick={() => handleWithdraw(app._id)} className="mt-3 text-xs font-medium text-danger-500 hover:underline">
                  Withdraw Application
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CandidateApplicationsPage;
