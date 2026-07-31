import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import companyService from '../../services/companyService';
import Skeleton from '../../components/ui/Skeleton';

const CompanyDetailPage = () => {
  const { slug } = useParams();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    companyService.getBySlug(slug).then(({ data }) => setCompany(data.data)).catch(() => setCompany(null)).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="mx-auto max-w-4xl px-4 py-12"><Skeleton className="h-40 w-full" /></div>;
  if (!company) return <div className="mx-auto max-w-4xl px-4 py-20 text-center">Company not found. <Link to="/companies" className="text-brand-600 hover:underline">Back to companies</Link></div>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="card p-8">
        <div className="flex items-center gap-4">
          {company.logo?.url && <img src={company.logo.url} alt={company.name} className="h-16 w-16 rounded-lg object-cover" />}
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{company.name}</h1>
            <p className="text-gray-500 dark:text-gray-400">{company.industry}</p>
          </div>
        </div>
        <p className="mt-6 whitespace-pre-line text-sm text-gray-600 dark:text-gray-300">{company.description}</p>
        <div className="mt-6 grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-300">
          {company.website && <p>Website: <a href={company.website} className="text-brand-600 hover:underline">{company.website}</a></p>}
          {company.email && <p>Email: {company.email}</p>}
          {company.phone && <p>Phone: {company.phone}</p>}
          {company.address && <p>Address: {company.address}</p>}
        </div>
      </div>
    </div>
  );
};

export default CompanyDetailPage;
