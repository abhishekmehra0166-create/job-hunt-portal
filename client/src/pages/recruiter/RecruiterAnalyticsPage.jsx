import { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import analyticsService from '../../services/analyticsService';
import StatCard from '../../components/ui/StatCard';
import Skeleton from '../../components/ui/Skeleton';
import { Briefcase, Users, Trophy, Percent } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const formatLabel = (s) => s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const RecruiterAnalyticsPage = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    analyticsService.getRecruiterAnalytics().then(({ data }) => setStats(data.data)).catch(() => setStats(null));
  }, []);

  if (!stats) {
    return <div className="space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>;
  }

  const chartData = {
    labels: stats.applicationsByStatus.map((s) => formatLabel(s._id)),
    datasets: [
      {
        label: 'Applications',
        data: stats.applicationsByStatus.map((s) => s.count),
        backgroundColor: '#1a56db',
        borderRadius: 6,
      },
    ],
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics</h1>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Jobs Posted" value={stats.jobsPosted} icon={Briefcase} color="brand" />
        <StatCard label="Applications" value={stats.totalApplications} icon={Users} color="brand" />
        <StatCard label="Selections" value={stats.selections} icon={Trophy} color="success" />
        <StatCard label="Hiring Ratio" value={`${stats.hiringRatio}%`} icon={Percent} color="warning" />
      </div>

      <div className="card mt-6 p-6">
        <h2 className="mb-4 font-semibold text-gray-900 dark:text-white">Applications by Status</h2>
        <Bar data={chartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
      </div>
    </div>
  );
};

export default RecruiterAnalyticsPage;
