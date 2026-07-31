import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import FormInput from '../../components/ui/FormInput';
import Modal from '../../components/ui/Modal';
import authService from '../../features/auth/authService';
import userService from '../../services/userService';
import { useAppDispatch } from '../../app/hooks';
import { logout } from '../../features/auth/authSlice';

const SettingsPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [saving, setSaving] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');

  const onChangePassword = async (data) => {
    setSaving(true);
    try {
      await authService.changePassword(data);
      toast.success('Password changed successfully.');
      reset();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to change password.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!confirm('Deactivate your account? You can log in again to reactivate.')) return;
    try {
      await userService.deactivate();
      toast.success('Account deactivated.');
      dispatch(logout());
      navigate('/login');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to deactivate account.');
    }
  };

  const handleDelete = async () => {
    try {
      await userService.deleteAccount(deletePassword);
      toast.success('Account deleted.');
      dispatch(logout());
      navigate('/');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete account.');
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>

      <form onSubmit={handleSubmit(onChangePassword)} className="card mt-6 space-y-4 p-6">
        <h2 className="font-semibold text-gray-900 dark:text-white">Change Password</h2>
        <FormInput
          label="Current Password"
          type="password"
          error={errors.currentPassword?.message}
          {...register('currentPassword', { required: 'Required' })}
        />
        <FormInput
          label="New Password"
          type="password"
          error={errors.newPassword?.message}
          {...register('newPassword', { required: 'Required', minLength: { value: 8, message: 'At least 8 characters' } })}
        />
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Change Password'}
        </button>
      </form>

      <div className="card mt-6 space-y-4 border-danger-200 p-6 dark:border-danger-900">
        <h2 className="font-semibold text-danger-600">Danger Zone</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">Deactivate Account</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Temporarily disable your account. Log in again to reactivate.</p>
          </div>
          <button onClick={handleDeactivate} className="btn-secondary">Deactivate</button>
        </div>
        <div className="flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-800">
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">Delete Account</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Permanently delete your account and all data.</p>
          </div>
          <button onClick={() => setShowDeleteModal(true)} className="btn-danger">Delete</button>
        </div>
      </div>

      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Confirm Account Deletion">
        <p className="text-sm text-gray-500 dark:text-gray-400">This action is permanent. Enter your password to confirm.</p>
        <FormInput
          type="password"
          label="Password"
          className="mt-4"
          value={deletePassword}
          onChange={(e) => setDeletePassword(e.target.value)}
        />
        <div className="mt-4 flex justify-end gap-3">
          <button onClick={() => setShowDeleteModal(false)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-danger">Delete Permanently</button>
        </div>
      </Modal>
    </div>
  );
};

export default SettingsPage;
