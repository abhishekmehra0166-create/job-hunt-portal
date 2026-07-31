import { UserPlus } from 'lucide-react';
import RegisterForm from './RegisterForm';
import { registerCandidate } from '../../features/auth/authSlice';

const RegisterCandidatePage = () => (
  <RegisterForm
    title="Create your candidate account"
    subtitle="Find your next opportunity on Job Hunt"
    thunk={registerCandidate}
    icon={UserPlus}
  />
);

export default RegisterCandidatePage;
