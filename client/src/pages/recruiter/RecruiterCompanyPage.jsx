import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Upload } from 'lucide-react';
import companyService from '../../services/companyService';
import FormInput from '../../components/ui/FormInput';
import FormTextarea from '../../components/ui/FormTextarea';
import Badge from '../../components/ui/Badge';

const statusColor = { draft: 'gray', submitted: 'warning', verified: 'success', rejected: 'danger' };

const RecruiterCompanyPage = () => {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const fetchCompany = async () => {
    setLoading(true);
    try {
      const { data } = await companyService.getMine();
      setCompany(data.data);
      if (data.data) reset(data.data);
    } catch {
      setCompany(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCompany(); }, []);

  const onSubmit = async (formData) => {
    setSaving(true);
    try {
      const { data } = await companyService.upsert(formData);
      setCompany(data.data);
      toast.success('Company profile saved.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitForVerification = async () => {
    setSubmitting(true);
    try {
      const { data } = await companyService.submit();
      setCompany(data.data);
      toast.success('Submitted for admin verification.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('logo', file);
    try {
      const { data } = await companyService.uploadLogo(formData);
      setCompany((prev) => ({ ...prev, logo: data.data.logo }));
      toast.success('Logo uploaded.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to upload logo.');
    }
  };

  if (loading) return null;

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Company Profile</h1>
        {company && <Badge color={statusColor[company.status]}>{company.status}</Badge>}
      </div>

      {company?.status === 'rejected' && (
        <div className="card mt-4 border-danger-200 bg-danger-50 p-4 dark:border-danger-900 dark:bg-danger-500/10">
          <p className="text-sm text-danger-700 dark:text-danger-500">Rejected: {company.rejectionReason}</p>
        </div>
      )}

      {company?.logo?.url && (
        <img src={company.logo.url} alt="Company logo" className="mt-4 h-16 w-16 rounded-lg object-cover" />
      )}

      <label className="btn-secondary mt-3 inline-flex cursor-pointer">
        <Upload className="h-4 w-4" /> Upload Logo
        <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
      </label>

      <form onSubmit={handleSubmit(onSubmit)} className="card mt-4 space-y-4 p-6">
        <FormInput label="Company Name" {...register('name', { required: true })} />
        <FormTextarea label="Description" {...register('description')} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput label="Industry" {...register('industry')} />
          <FormInput label="Website" {...register('website')} />
          <FormInput label="Email" type="email" {...register('email')} />
          <FormInput label="Phone" {...register('phone')} />
          <FormInput label="LinkedIn" {...register('linkedin')} />
          <FormInput label="GST (optional)" {...register('gst')} />
        </div>
        <FormInput label="Address" {...register('address')} />

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Draft'}
          </button>
          {company?.status !== 'verified' && company?.status !== 'submitted' && (
            <button type="button" onClick={handleSubmitForVerification} disabled={submitting} className="btn-secondary">
              {submitting ? 'Submitting...' : 'Submit for Verification'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default RecruiterCompanyPage;
