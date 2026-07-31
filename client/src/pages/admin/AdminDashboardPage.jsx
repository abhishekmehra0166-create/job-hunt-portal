import { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend } from 'chart.js';
import { Users, Briefcase, Building2, FileText, Clock, Hourglass } from 'lucide-react';
import adminService from '../../services/adminService';
import StatCard from '../../components/ui/StatCard';
import Skeleton from '../../components/ui/Skeleton';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const AdminDashboardPage = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    adminService.getAnalytics().then(({ data }) => setData(data.data)).catch(() => setData(null));
  }, []);

  if (!data) {
    return <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">{[...Array(8)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>;
  }

  const { totals, monthlyRegistrations } = data;

  const chartData = {
    labels: monthlyRegistrations.map((m) => `${MONTH_NAMES[m._id.month - 1]} ${m._id.year}`),
    datasets: [
      {
        label: 'New Registrations',
        data: monthlyRegistrations.map((m) => m.count),
        borderColor: '#1a56db',
        backgroundColor: 'rgba(26,86,219,0.1)',
        fill: true,
        tension: 0.3,
      },
    ],
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total Users" value={totals.users} icon={Users} color="brand" />
        <StatCard label="Recruiters" value={totals.recruiters} icon={Users} color="brand" />
        <StatCard label="Candidates" value={totals.candidates} icon={Users} color="brand" />
        <StatCard label="Pending Recruiters" value={totals.pendingRecruiters} icon={Hourglass} color="warning" />
        <StatCard label="Total Jobs" value={totals.jobs} icon={Briefcase} color="brand" />
        <StatCard label="Active Jobs" value={totals.activeJobs} icon={Briefcase} color="success" />
        <StatCard label="Expired Jobs" value={totals.expiredJobs} icon={Clock} color="danger" />
        <StatCard label="Companies" value={totals.companies} icon={Building2} color="brand" />
        <StatCard label="Pending Companies" value={totals.pendingCompanies} icon={Hourglass} color="warning" />
        <StatCard label="Applications" value={totals.applications} icon={FileText} color="brand" />
      </div>

      <div className="card mt-6 p-6">
        <h2 className="mb-4 font-semibold text-gray-900 dark:text-white">Monthly Registrations (Last 6 Months)</h2>
        <Line data={chartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
      </div>
    </div>
  );
};

export default AdminDashboardPage;
