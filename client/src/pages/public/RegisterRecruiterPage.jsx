import { Building2 } from 'lucide-react';
import RegisterForm from './RegisterForm';
import { registerRecruiter } from '../../features/auth/authSlice';

const RegisterRecruiterPage = () => (
  <RegisterForm
    title="Create your recruiter account"
    subtitle="Post jobs and hire top talent — subject to admin approval"
    thunk={registerRecruiter}
    icon={Building2}
  />
);

export default RegisterRecruiterPage;
