import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Briefcase, Users, MoreVertical } from 'lucide-react';
import jobService from '../../services/jobService';
import Skeleton from '../../components/ui/Skeleton';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';

const statusColor = { draft: 'gray', active: 'success', paused: 'warning', archived: 'gray', closed: 'danger', expired: 'danger' };
const formatLabel = (s) => s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const RecruiterJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openMenu, setOpenMenu] = useState(null);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const { data } = await jobService.getMyJobs();
      setJobs(data.data);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, []);

  const runAction = async (fn, id, successMsg) => {
    try {
      await fn(id);
      toast.success(successMsg);
      fetchJobs();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Action failed.');
    } finally {
      setOpenMenu(null);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this job permanently? This also deletes all applications.')) return;
    runAction(jobService.remove, id, 'Job deleted.');
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Jobs</h1>
        <Link to="/recruiter/jobs/new" className="btn-primary">
          <Plus className="h-4 w-4" /> Post a Job
        </Link>
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>
      ) : jobs.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={Briefcase} title="No jobs posted yet" description="Create your first job listing to start receiving applications." action={<Link to="/recruiter/jobs/new" className="btn-primary">Post a Job</Link>} />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {jobs.map((job) => (
            <div key={job._id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{job.title}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{job.location} · {formatLabel(job.employmentType)}</p>
                  <p className="mt-1 text-xs text-gray-400">Deadline {new Date(job.deadline).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge color={statusColor[job.status]}>{formatLabel(job.status)}</Badge>
                  <div className="relative">
                    <button onClick={() => setOpenMenu(openMenu === job._id ? null : job._id)} className="rounded-lg p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                    {openMenu === job._id && (
                      <div className="absolute right-0 z-10 mt-1 w-44 rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-900">
                        <Link to={`/recruiter/jobs/${job._id}/edit`} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800">Edit</Link>
                        {job.status === 'active' && <button onClick={() => runAction(jobService.pause, job._id, 'Job paused.')} className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800">Pause</button>}
                        {job.status === 'paused' && <button onClick={() => runAction(jobService.reopen, job._id, 'Job reopened.')} className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800">Reopen</button>}
                        <button onClick={() => runAction(jobService.duplicate, job._id, 'Job duplicated.')} className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800">Duplicate</button>
                        <button onClick={() => runAction(jobService.close, job._id, 'Job closed.')} className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800">Close</button>
                        <button onClick={() => runAction(jobService.archive, job._id, 'Job archived.')} className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800">Archive</button>
                        <button onClick={() => handleDelete(job._id)} className="block w-full px-4 py-2 text-left text-sm text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-500/10">Delete</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <Link to={`/recruiter/jobs/${job._id}/applicants`} className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline">
                <Users className="h-4 w-4" /> {job.applicationsCount || 0} Applicants
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecruiterJobsPage;
