import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import companyService from '../../services/companyService';
import Skeleton from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';

const CompaniesListPage = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    companyService.list().then(({ data }) => setCompanies(data.data)).catch(() => setCompanies([])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Companies Hiring Now</h1>
      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : companies.length === 0 ? (
        <div className="mt-6"><EmptyState icon={Building2} title="No companies yet" description="Check back soon." /></div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((c) => (
            <Link key={c._id} to={`/companies/${c.slug}`} className="card p-5 hover:border-brand-300">
              {c.logo?.url ? (
                <img src={c.logo.url} alt={c.name} className="h-12 w-12 rounded-lg object-cover" />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 font-bold text-brand-600 dark:bg-brand-900/40">{c.name?.[0]}</div>
              )}
              <p className="mt-3 font-semibold text-gray-900 dark:text-white">{c.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{c.industry}</p>
              <p className="mt-2 text-xs text-gray-400">{c.activeJobsCount} active jobs</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default CompaniesListPage;
