import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import adminService from '../../services/adminService';
import FormInput from '../../components/ui/FormInput';

const AdminSettingsPage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    adminService.getSettings().then(({ data }) => {
      reset({
        siteName: data.data.siteName,
        siteTagline: data.data.siteTagline,
        contactEmail: data.data.contactEmail,
        contactPhone: data.data.contactPhone,
        facebook: data.data.socialLinks?.facebook,
        twitter: data.data.socialLinks?.twitter,
        linkedin: data.data.socialLinks?.linkedin,
        instagram: data.data.socialLinks?.instagram,
      });
    }).finally(() => setLoading(false));
  }, [reset]);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await adminService.updateSettings({
        siteName: data.siteName,
        siteTagline: data.siteTagline,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        socialLinks: {
          facebook: data.facebook,
          twitter: data.twitter,
          linkedin: data.linkedin,
          instagram: data.instagram,
        },
      });
      toast.success('Settings updated.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">System Settings</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="card mt-6 space-y-4 p-6">
        <h2 className="font-semibold text-gray-900 dark:text-white">General</h2>
        <FormInput label="Site Name" {...register('siteName')} />
        <FormInput label="Tagline" {...register('siteTagline')} />
        <FormInput label="Contact Email" {...register('contactEmail')} />
        <FormInput label="Contact Phone" {...register('contactPhone')} />

        <h2 className="pt-2 font-semibold text-gray-900 dark:text-white">Social Links</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput label="Facebook" {...register('facebook')} />
          <FormInput label="Twitter" {...register('twitter')} />
          <FormInput label="LinkedIn" {...register('linkedin')} />
          <FormInput label="Instagram" {...register('instagram')} />
        </div>

        <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Settings'}</button>
      </form>
    </div>
  );
};

export default AdminSettingsPage;
