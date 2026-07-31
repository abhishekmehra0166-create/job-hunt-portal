import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, X } from 'lucide-react';
import toast from 'react-hot-toast';
import userService from '../../services/userService';
import Skeleton from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';

const CandidateSavedJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSaved = async () => {
    setLoading(true);
    try {
      const { data } = await userService.getSavedJobs();
      setJobs(data.data);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSaved(); }, []);

  const handleRemove = async (jobId) => {
    try {
      await userService.removeSavedJob(jobId);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      toast.success('Removed from saved jobs.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to remove.');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Saved Jobs</h1>

      {loading ? (
        <div className="mt-6 space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : jobs.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={Bookmark} title="No saved jobs" description="Bookmark jobs you're interested in to find them here later." action={<Link to="/jobs" className="btn-primary">Browse Jobs</Link>} />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {jobs.map((job) => (
            <div key={job._id} className="card flex items-center justify-between p-5">
              <Link to={`/jobs/${job._id}`} className="flex-1">
                <p className="font-semibold text-gray-900 dark:text-white">{job.title}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{job.company?.name} · {job.location}</p>
              </Link>
              <button onClick={() => handleRemove(job._id)} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CandidateSavedJobsPage;
