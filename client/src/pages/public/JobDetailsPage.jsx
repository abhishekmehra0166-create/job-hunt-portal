import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Briefcase, Clock, IndianRupee, Bookmark, BookmarkCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import jobService from '../../services/jobService';
import applicationService from '../../services/applicationService';
import userService from '../../services/userService';
import Skeleton from '../../components/ui/Skeleton';
import Badge from '../../components/ui/Badge';
import { useAppSelector } from '../../app/hooks';
import { ROLES } from '../../utils/roles';

const formatLabel = (s) => s?.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const JobDetailsPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      setLoading(true);
      try {
        const { data } = await jobService.getById(id);
        setJob(data.data);
      } catch {
        setJob(null);
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await applicationService.apply(id, {});
      setApplied(true);
      toast.success('Application submitted!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to apply. Make sure you have a resume uploaded.');
    } finally {
      setApplying(false);
    }
  };

  const handleSaveToggle = async () => {
    try {
      if (saved) {
        await userService.removeSavedJob(id);
        setSaved(false);
      } else {
        await userService.saveJob(id);
        setSaved(true);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Something went wrong.');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <p className="text-lg font-semibold text-gray-900 dark:text-white">Job not found</p>
        <Link to="/jobs" className="mt-4 inline-block text-brand-600 hover:underline">Back to job search</Link>
      </div>
    );
  }

  const isCandidate = user?.role === ROLES.CANDIDATE;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="card p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{job.title}</h1>
            <p className="mt-1 text-gray-500 dark:text-gray-400">{job.company?.name}</p>
          </div>
          {isCandidate && (
            <button onClick={handleSaveToggle} className="btn-secondary" aria-label="Save job">
              {saved ? <BookmarkCheck className="h-5 w-5 text-brand-600" /> : <Bookmark className="h-5 w-5" />}
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <Badge color="brand">{formatLabel(job.workMode)}</Badge>
          <Badge color="gray">{formatLabel(job.employmentType)}</Badge>
          {job.isExpired && <Badge color="danger">Expired</Badge>}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-300 sm:grid-cols-4">
          <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-gray-400" />{job.location}</div>
          <div className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-gray-400" />{job.experience?.min}-{job.experience?.max || '∞'} yrs</div>
          <div className="flex items-center gap-2"><IndianRupee className="h-4 w-4 text-gray-400" />{job.salary?.min ? `${job.salary.min}-${job.salary.max}` : 'Not disclosed'}</div>
          <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-gray-400" />Deadline {new Date(job.deadline).toLocaleDateString()}</div>
        </div>

        <div className="mt-8">
          <h2 className="font-semibold text-gray-900 dark:text-white">Job Description</h2>
          <p className="mt-2 whitespace-pre-line text-sm text-gray-600 dark:text-gray-300">{job.description}</p>
        </div>

        {job.skills?.length > 0 && (
          <div className="mt-6">
            <h2 className="font-semibold text-gray-900 dark:text-white">Skills</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {job.skills.map((s) => <Badge key={s} color="gray">{s}</Badge>)}
            </div>
          </div>
        )}

        {job.benefits?.length > 0 && (
          <div className="mt-6">
            <h2 className="font-semibold text-gray-900 dark:text-white">Benefits</h2>
            <ul className="mt-2 list-inside list-disc text-sm text-gray-600 dark:text-gray-300">
              {job.benefits.map((b) => <li key={b}>{b}</li>)}
            </ul>
          </div>
        )}

        <div className="mt-8 border-t border-gray-100 pt-6 dark:border-gray-800">
          {!isAuthenticated ? (
            <Link to="/login" className="btn-primary">Log in to Apply</Link>
          ) : isCandidate ? (
            <button onClick={handleApply} disabled={applying || applied || job.isExpired} className="btn-primary">
              {applied ? 'Applied ✓' : applying ? 'Submitting...' : 'Apply Now'}
            </button>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">Only candidates can apply to jobs.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobDetailsPage;
