import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import FormInput from '../../components/ui/FormInput';
import { useAppDispatch, useAppSelector } from '../../app/hooks';

const PASSWORD_HELP = '8+ characters, with uppercase, lowercase, a number, and a symbol.';

const RegisterForm = ({ title, subtitle, thunk, icon: Icon }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status } = useAppSelector((state) => state.auth);
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const password = watch('password');

  const onSubmit = async (data) => {
    const result = await dispatch(thunk(data));
    if (thunk.fulfilled.match(result)) {
      navigate('/verify-otp', { state: { email: data.email } });
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="card p-8">
        <div className="mb-6 text-center">
          {Icon && <Icon className="mx-auto h-8 w-8 text-brand-600" />}
          <h1 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Full Name"
            error={errors.name?.message}
            {...register('name', { required: 'Name is required' })}
          />
          <FormInput
            label="Email"
            type="email"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />
          <FormInput
            label="Phone"
            type="tel"
            placeholder="+919876543210"
            error={errors.phone?.message}
            {...register('phone')}
          />
          <FormInput
            label="Password"
            type="password"
            error={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: PASSWORD_HELP },
            })}
          />
          <p className="-mt-2 text-xs text-gray-400">{PASSWORD_HELP}</p>
          <FormInput
            label="Confirm Password"
            type="password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (value) => value === password || 'Passwords do not match',
            })}
          />

          <button type="submit" disabled={status === 'loading'} className="btn-primary w-full">
            {status === 'loading' ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegisterForm;
