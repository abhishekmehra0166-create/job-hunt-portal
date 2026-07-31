import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Users, Calendar, Trophy } from 'lucide-react';
import analyticsService from '../../services/analyticsService';
import companyService from '../../services/companyService';
import StatCard from '../../components/ui/StatCard';
import Skeleton from '../../components/ui/Skeleton';
import Badge from '../../components/ui/Badge';
import { useAppSelector } from '../../app/hooks';

const statusColor = { draft: 'gray', submitted: 'warning', verified: 'success', rejected: 'danger' };

const RecruiterDashboardPage = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [stats, setStats] = useState(null);
  const [company, setCompany] = useState(null);

  useEffect(() => {
    analyticsService.getRecruiterAnalytics().then(({ data }) => setStats(data.data)).catch(() => setStats(null));
    companyService.getMine().then(({ data }) => setCompany(data.data)).catch(() => setCompany(null));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>

      {!company && (
        <div className="card mt-6 border-warning-200 bg-warning-50 p-5 dark:border-warning-900 dark:bg-warning-500/10">
          <p className="font-medium text-warning-700 dark:text-warning-500">Set up your company profile</p>
          <p className="mt-1 text-sm text-warning-700/80 dark:text-warning-500/80">You need a verified company profile before you can post jobs.</p>
          <Link to="/recruiter/company" className="btn-primary mt-3 inline-flex">Set Up Company</Link>
        </div>
      )}

      {company && company.status !== 'verified' && (
        <div className="card mt-6 p-5">
          <p className="text-sm text-gray-600 dark:text-gray-300">Company verification status: <Badge color={statusColor[company.status]}>{company.status}</Badge></p>
          {company.status === 'rejected' && <p className="mt-1 text-sm text-danger-500">{company.rejectionReason}</p>}
        </div>
      )}

      {!stats ? (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Jobs Posted" value={stats.jobsPosted} icon={Briefcase} color="brand" />
          <StatCard label="Applications" value={stats.totalApplications} icon={Users} color="brand" />
          <StatCard label="Interviews" value={stats.interviews} icon={Calendar} color="warning" />
          <StatCard label="Selections" value={stats.selections} icon={Trophy} color="success" />
        </div>
      )}

      <div className="mt-8 flex flex-col gap-4 sm:flex-row">
        <Link to="/recruiter/jobs" className="card flex-1 p-6 text-center hover:border-brand-300">
          <p className="font-semibold text-gray-900 dark:text-white">Manage Jobs</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Post, edit, and track your listings</p>
        </Link>
        <Link to="/recruiter/analytics" className="card flex-1 p-6 text-center hover:border-brand-300">
          <p className="font-semibold text-gray-900 dark:text-white">View Analytics</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Hiring funnel and performance</p>
        </Link>
      </div>
    </div>
  );
};

export default RecruiterDashboardPage;
