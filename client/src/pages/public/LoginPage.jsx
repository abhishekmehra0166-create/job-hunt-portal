import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { LogIn } from 'lucide-react';
import FormInput from '../../components/ui/FormInput';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { login } from '../../features/auth/authSlice';
import { ROLES } from '../../utils/roles';

const dashboardPathForRole = {
  [ROLES.CANDIDATE]: '/candidate/dashboard',
  [ROLES.RECRUITER]: '/recruiter/dashboard',
  [ROLES.SUPER_ADMIN]: '/admin/dashboard',
};

const LoginPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status } = useAppSelector((state) => state.auth);
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [submitError, setSubmitError] = useState('');

  const onSubmit = async (data) => {
    setSubmitError('');
    const result = await dispatch(login(data));
    if (login.fulfilled.match(result)) {
      const role = result.payload.user.role;
      const from = location.state?.from?.pathname;
      navigate(from || dashboardPathForRole[role] || '/');
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="card p-8">
        <div className="mb-6 text-center">
          <LogIn className="mx-auto h-8 w-8 text-brand-600" />
          <h1 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">Welcome back</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Log in to your Job Hunt account</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Email"
            type="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />
          <FormInput
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password', { required: 'Password is required' })}
          />

          <div className="flex items-center justify-end text-sm">
            <Link to="/forgot-password" className="font-medium text-brand-600 hover:underline">
              Forgot password?
            </Link>
          </div>

          {submitError && <p className="text-sm text-danger-500">{submitError}</p>}

          <button type="submit" disabled={status === 'loading'} className="btn-primary w-full">
            {status === 'loading' ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-brand-600 hover:underline">
            Sign up as a candidate
          </Link>{' '}
          or{' '}
          <Link to="/recruiter/register" className="font-medium text-brand-600 hover:underline">
            as a recruiter
          </Link>
        </p>
        <p className="mt-2 text-center text-xs text-gray-400">
          <Link to="/admin/login" className="hover:text-brand-600 hover:underline">Admin login</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
