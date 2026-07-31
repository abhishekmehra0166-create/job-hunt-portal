import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MapPin, Briefcase, Clock } from 'lucide-react';
import jobService from '../../services/jobService';
import Skeleton from '../../components/ui/Skeleton';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';

const WORK_MODES = ['remote', 'hybrid', 'onsite'];
const EMPLOYMENT_TYPES = ['full_time', 'part_time', 'contract', 'internship'];

const formatLabel = (s) => s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const JobsListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [filters, setFilters] = useState({
    workMode: searchParams.getAll('workMode'),
    employmentType: searchParams.getAll('employmentType'),
    sort: searchParams.get('sort') || 'newest',
  });

  const fetchJobs = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        keyword: keyword || undefined,
        workMode: filters.workMode.length ? filters.workMode.join(',') : undefined,
        employmentType: filters.employmentType.length ? filters.employmentType.join(',') : undefined,
        sort: filters.sort,
        page,
        limit: 10,
      };
      const { data } = await jobService.search(params);
      setJobs(data.data);
      setMeta(data.meta);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword, filters]);

  useEffect(() => { fetchJobs(1); }, [fetchJobs]);

  const toggleFilter = (key, value) => {
    setFilters((prev) => {
      const list = prev[key].includes(value) ? prev[key].filter((v) => v !== value) : [...prev[key], value];
      return { ...prev, [key]: list };
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <Search className="h-5 w-5 text-gray-400" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchJobs(1)}
            placeholder="Job title, skills, or keyword"
            className="w-full border-none bg-transparent text-sm outline-none placeholder:text-gray-400 dark:text-gray-100"
          />
        </div>
        <button onClick={() => fetchJobs(1)} className="btn-primary">Search</button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* ---------------- Filters ---------------- */}
        <aside className="card h-fit p-5 lg:col-span-1">
          <p className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">Work Mode</p>
          <div className="space-y-2">
            {WORK_MODES.map((mode) => (
              <label key={mode} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                <input type="checkbox" checked={filters.workMode.includes(mode)} onChange={() => toggleFilter('workMode', mode)} />
                {formatLabel(mode)}
              </label>
            ))}
          </div>

          <p className="mb-3 mt-6 text-sm font-semibold text-gray-900 dark:text-gray-100">Employment Type</p>
          <div className="space-y-2">
            {EMPLOYMENT_TYPES.map((type) => (
              <label key={type} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                <input type="checkbox" checked={filters.employmentType.includes(type)} onChange={() => toggleFilter('employmentType', type)} />
                {formatLabel(type)}
              </label>
            ))}
          </div>

          <p className="mb-3 mt-6 text-sm font-semibold text-gray-900 dark:text-gray-100">Sort By</p>
          <select
            value={filters.sort}
            onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value }))}
            className="input-field"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="salary_high">Highest Salary</option>
          </select>
        </aside>

        {/* ---------------- Results ---------------- */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
            </div>
          ) : jobs.length === 0 ? (
            <EmptyState icon={Briefcase} title="No jobs found" description="Try adjusting your filters or search keyword." />
          ) : (
            <>
              <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">{meta.total} jobs found</p>
              <div className="space-y-4">
                {jobs.map((job) => (
                  <Link key={job._id} to={`/jobs/${job._id}`} className="card block p-5 transition hover:border-brand-300">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{job.title}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{job.company?.name}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                          <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location}</span>
                          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{formatLabel(job.employmentType)}</span>
                        </div>
                      </div>
                      <Badge color="brand">{formatLabel(job.workMode)}</Badge>
                    </div>
                    {job.skills?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {job.skills.slice(0, 5).map((s) => (
                          <Badge key={s} color="gray">{s}</Badge>
                        ))}
                      </div>
                    )}
                  </Link>
                ))}
              </div>

              {meta.pages > 1 && (
                <div className="mt-8 flex justify-center gap-2">
                  {[...Array(meta.pages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => fetchJobs(i + 1)}
                      className={`h-9 w-9 rounded-lg text-sm font-medium ${meta.page === i + 1 ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 dark:bg-gray-900 dark:text-gray-300'}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobsListPage;
