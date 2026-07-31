import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Bookmark, Calendar, Trophy } from 'lucide-react';
import analyticsService from '../../services/analyticsService';
import StatCard from '../../components/ui/StatCard';
import Skeleton from '../../components/ui/Skeleton';
import { useAppSelector } from '../../app/hooks';

const CandidateDashboardPage = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    analyticsService.getCandidateAnalytics()
      .then(({ data }) => setStats(data.data))
      .catch(() => setStats({ totalApplications: 0, interviews: 0, offers: 0, shortlisted: 0, savedJobsCount: 0 }));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Here's what's happening with your job search.</p>

      {!stats ? (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Applications" value={stats.totalApplications} icon={FileText} color="brand" />
          <StatCard label="Interviews" value={stats.interviews} icon={Calendar} color="warning" />
          <StatCard label="Offers" value={stats.offers} icon={Trophy} color="success" />
          <StatCard label="Saved Jobs" value={stats.savedJobsCount} icon={Bookmark} color="brand" />
        </div>
      )}

      <div className="card mt-8 p-6">
        <h2 className="font-semibold text-gray-900 dark:text-white">Profile Completion</h2>
        <div className="mt-3 h-2.5 w-full rounded-full bg-gray-100 dark:bg-gray-800">
          <div className="h-2.5 rounded-full bg-brand-600" style={{ width: `${user?.profileCompletion || 0}%` }} />
        </div>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{user?.profileCompletion || 0}% complete</p>
        {(user?.profileCompletion || 0) < 100 && (
          <Link to="/candidate/profile" className="btn-primary mt-4 inline-flex">Complete your profile</Link>
        )}
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row">
        <Link to="/jobs" className="card flex-1 p-6 text-center hover:border-brand-300">
          <p className="font-semibold text-gray-900 dark:text-white">Browse Jobs</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Find your next opportunity</p>
        </Link>
        <Link to="/candidate/applications" className="card flex-1 p-6 text-center hover:border-brand-300">
          <p className="font-semibold text-gray-900 dark:text-white">Track Applications</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">See where you stand</p>
        </Link>
      </div>
    </div>
  );
};

export default CandidateDashboardPage;
