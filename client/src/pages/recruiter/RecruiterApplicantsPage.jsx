import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Users } from 'lucide-react';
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

const RecruiterApplicantsPage = () => {
  const { jobId } = useParams();
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applicationService.getJobApplicants(jobId)
      .then(({ data }) => setApplicants(data.data))
      .catch(() => setApplicants([]))
      .finally(() => setLoading(false));
  }, [jobId]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Applicants</h1>

      {loading ? (
        <div className="mt-6 space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : applicants.length === 0 ? (
        <div className="mt-6"><EmptyState icon={Users} title="No applicants yet" description="Once candidates apply, they'll show up here." /></div>
      ) : (
        <div className="mt-6 space-y-3">
          {applicants.map((app) => (
            <Link key={app._id} to={`/recruiter/applications/${app._id}`} className="card flex items-center justify-between p-5 hover:border-brand-300">
              <div className="flex items-center gap-3">
                {app.candidate?.profilePhoto?.url ? (
                  <img src={app.candidate.profilePhoto.url} alt="" className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 font-semibold text-brand-700 dark:bg-brand-900/40">
                    {app.candidate?.name?.[0]}
                  </div>
                )}
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{app.candidate?.name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{app.candidate?.email} · {app.candidate?.location}</p>
                </div>
              </div>
              <Badge color={statusColor[app.status]}>{formatLabel(app.status)}</Badge>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecruiterApplicantsPage;
