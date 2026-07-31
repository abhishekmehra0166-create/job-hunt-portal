import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import FormInput from '../../components/ui/FormInput';
import authService from '../../features/auth/authService';

const ForgotPasswordPage = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await authService.forgotPassword(data);
      setSubmitted(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="card p-8">
        <div className="mb-6 text-center">
          <KeyRound className="mx-auto h-8 w-8 text-brand-600" />
          <h1 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">Forgot password</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            We'll email you a link to reset it.
          </p>
        </div>

        {submitted ? (
          <p className="rounded-lg bg-success-50 p-4 text-center text-sm text-success-700 dark:bg-success-500/10 dark:text-success-500">
            If an account exists for that email, a reset link is on its way.
          </p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormInput
              label="Email"
              type="email"
              error={errors.email?.message}
              {...register('email', { required: 'Email is required' })}
            />
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
