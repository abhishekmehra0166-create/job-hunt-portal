import { Link } from 'react-router-dom';
import { Search, Briefcase, Building2, Users } from 'lucide-react';

const stats = [
  { label: 'Active Jobs', value: '12,000+', icon: Briefcase },
  { label: 'Companies', value: '3,500+', icon: Building2 },
  { label: 'Candidates', value: '80,000+', icon: Users },
];

const HomePage = () => (
  <div>
    <section className="bg-gradient-to-b from-brand-50 to-white dark:from-gray-900 dark:to-gray-950">
      <div className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl">
          Find the job that <span className="text-brand-600">fits your life</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600 dark:text-gray-300">
          Thousands of verified companies. Millions of opportunities. Your next role starts here.
        </p>

        <form className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 rounded-xl bg-white p-3 shadow-lg dark:bg-gray-900 sm:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 dark:border-gray-700">
            <Search className="h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Job title, skills, or company"
              className="w-full border-none bg-transparent text-sm outline-none placeholder:text-gray-400"
            />
          </div>
          <button type="submit" className="btn-primary">
            Search Jobs
          </button>
        </form>

        <div className="mt-10 grid grid-cols-3 gap-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="card p-4">
              <Icon className="mx-auto h-6 w-6 text-brand-600" />
              <p className="mt-2 text-xl font-bold text-gray-900 dark:text-white">{value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="text-center text-2xl font-bold text-gray-900 dark:text-white">
        Ready to hire top talent?
      </h2>
      <p className="mx-auto mt-2 max-w-xl text-center text-gray-500 dark:text-gray-400">
        Post a job in minutes and connect with candidates who are the right fit.
      </p>
      <div className="mt-6 flex justify-center">
        <Link to="/recruiter/register" className="btn-primary">
          Post a Job as a Recruiter
        </Link>
      </div>
    </section>
  </div>
);

export default HomePage;
