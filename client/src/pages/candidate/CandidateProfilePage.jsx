import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Upload, Trash2, Star, FileText } from 'lucide-react';
import userService from '../../services/userService';
import FormInput from '../../components/ui/FormInput';
import FormTextarea from '../../components/ui/FormTextarea';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchCurrentUser } from '../../features/auth/authSlice';

const CandidateProfilePage = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [resumes, setResumes] = useState(user?.resumes || []);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      bio: user?.bio || '',
      location: user?.location || '',
      skills: user?.skills?.join(', ') || '',
      github: user?.github || '',
      linkedin: user?.linkedin || '',
      portfolio: user?.portfolio || '',
      phone: user?.phone || '',
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        bio: user.bio || '',
        location: user.location || '',
        skills: user.skills?.join(', ') || '',
        github: user.github || '',
        linkedin: user.linkedin || '',
        portfolio: user.portfolio || '',
        phone: user.phone || '',
      });
      setResumes(user.resumes || []);
    }
  }, [user, reset]);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await userService.updateProfile({
        ...data,
        skills: data.skills.split(',').map((s) => s.trim()).filter(Boolean),
      });
      toast.success('Profile updated.');
      dispatch(fetchCurrentUser());
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingResume(true);
    const formData = new FormData();
    formData.append('resume', file);
    try {
      const { data } = await userService.uploadResume(formData);
      setResumes(data.data);
      toast.success('Resume uploaded.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to upload resume.');
    } finally {
      setUploadingResume(false);
      e.target.value = '';
    }
  };

  const handleDeleteResume = async (resumeId) => {
    try {
      const { data } = await userService.deleteResume(resumeId);
      setResumes(data.data);
      toast.success('Resume deleted.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete resume.');
    }
  };

  const handleSetDefault = async (resumeId) => {
    try {
      const { data } = await userService.setDefaultResume(resumeId);
      setResumes(data.data);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to set default resume.');
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Profile</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="card mt-6 space-y-4 p-6">
        <FormTextarea label="Bio" {...register('bio')} placeholder="Tell recruiters about yourself..." />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput label="Location" {...register('location')} />
          <FormInput label="Phone" {...register('phone')} />
        </div>
        <FormInput label="Skills (comma separated)" {...register('skills')} placeholder="React, Node.js, MongoDB" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormInput label="GitHub" {...register('github')} />
          <FormInput label="LinkedIn" {...register('linkedin')} />
          <FormInput label="Portfolio" {...register('portfolio')} />
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      <div className="card mt-6 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900 dark:text-white">Resumes</h2>
          <label className="btn-secondary cursor-pointer">
            <Upload className="h-4 w-4" />
            {uploadingResume ? 'Uploading...' : 'Upload'}
            <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} disabled={uploadingResume} />
          </label>
        </div>

        {resumes.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">No resumes uploaded yet.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {resumes.map((r) => (
              <div key={r._id} className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                <a href={r.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-gray-700 hover:text-brand-600 dark:text-gray-300">
                  <FileText className="h-4 w-4" />
                  {r.fileName}
                  {r.isDefault && <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">Default</span>}
                </a>
                <div className="flex items-center gap-2">
                  {!r.isDefault && (
                    <button onClick={() => handleSetDefault(r._id)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800" title="Set as default">
                      <Star className="h-4 w-4" />
                    </button>
                  )}
                  <button onClick={() => handleDeleteResume(r._id)} className="rounded-lg p-1.5 text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-500/10" title="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CandidateProfilePage;
