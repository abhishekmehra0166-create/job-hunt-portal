import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import FormInput from '../../components/ui/FormInput';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { adminLogin } from '../../features/auth/authSlice';

const AdminLoginPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status } = useAppSelector((state) => state.auth);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    const result = await dispatch(adminLogin(data));
    if (adminLogin.fulfilled.match(result)) {
      navigate('/admin/dashboard');
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="card p-8">
        <div className="mb-6 text-center">
          <ShieldCheck className="mx-auto h-8 w-8 text-brand-600" />
          <h1 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">Admin Login</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Restricted access</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Admin Email"
            type="email"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />
          <FormInput
            label="Password"
            type="password"
            error={errors.password?.message}
            {...register('password', { required: 'Password is required' })}
          />
          <button type="submit" disabled={status === 'loading'} className="btn-primary w-full">
            {status === 'loading' ? 'Verifying...' : 'Log In'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLoginPage;
