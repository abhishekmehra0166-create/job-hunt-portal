import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { MailCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import FormInput from '../../components/ui/FormInput';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { verifyOtp } from '../../features/auth/authSlice';
import authService from '../../features/auth/authService';

const VerifyOtpPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { pendingVerificationEmail, status } = useAppSelector((state) => state.auth);
  const email = location.state?.email || pendingVerificationEmail || '';
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { email } });
  const [resending, setResending] = useState(false);

  const onSubmit = async (data) => {
    const result = await dispatch(verifyOtp(data));
    if (verifyOtp.fulfilled.match(result)) {
      navigate('/login');
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await authService.resendOtp({ email });
      toast.success('A new OTP has been sent.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="card p-8">
        <div className="mb-6 text-center">
          <MailCheck className="mx-auto h-8 w-8 text-brand-600" />
          <h1 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">Verify your email</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Enter the 6-digit code sent to your email address.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Email"
            type="email"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />
          <FormInput
            label="OTP"
            inputMode="numeric"
            maxLength={6}
            placeholder="000000"
            error={errors.otp?.message}
            {...register('otp', { required: 'OTP is required', minLength: { value: 6, message: 'OTP must be 6 digits' } })}
          />
          <button type="submit" disabled={status === 'loading'} className="btn-primary w-full">
            {status === 'loading' ? 'Verifying...' : 'Verify Email'}
          </button>
        </form>

        <button
          type="button"
          onClick={handleResend}
          disabled={resending || !email}
          className="mt-4 w-full text-center text-sm font-medium text-brand-600 hover:underline disabled:opacity-50"
        >
          {resending ? 'Sending...' : "Didn't get a code? Resend OTP"}
        </button>
      </div>
    </div>
  );
};

export default VerifyOtpPage;
