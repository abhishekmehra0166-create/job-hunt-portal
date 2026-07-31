import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import jobService from '../../services/jobService';
import FormInput from '../../components/ui/FormInput';
import FormTextarea from '../../components/ui/FormTextarea';
import FormSelect from '../../components/ui/FormSelect';

const WORK_MODE_OPTIONS = [
  { value: 'onsite', label: 'Onsite' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'remote', label: 'Remote' },
];
const EMPLOYMENT_TYPE_OPTIONS = [
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
];

const RecruiterJobFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (!isEdit) return;
    jobService.getById(id).then(({ data }) => {
      const job = data.data;
      reset({
        title: job.title,
        description: job.description,
        location: job.location,
        workMode: job.workMode,
        employmentType: job.employmentType,
        vacancies: job.vacancies,
        deadline: job.deadline?.slice(0, 10),
        skills: job.skills?.join(', '),
        benefits: job.benefits?.join(', '),
        salaryMin: job.salary?.min,
        salaryMax: job.salary?.max,
        experienceMin: job.experience?.min,
        experienceMax: job.experience?.max,
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id, isEdit, reset]);

  const onSubmit = async (data) => {
    setSaving(true);
    const payload = {
      title: data.title,
      description: data.description,
      location: data.location,
      workMode: data.workMode,
      employmentType: data.employmentType,
      vacancies: Number(data.vacancies) || 1,
      deadline: data.deadline,
      skills: data.skills?.split(',').map((s) => s.trim()).filter(Boolean) || [],
      benefits: data.benefits?.split(',').map((s) => s.trim()).filter(Boolean) || [],
      salary: { min: Number(data.salaryMin) || 0, max: Number(data.salaryMax) || 0 },
      experience: { min: Number(data.experienceMin) || 0, max: Number(data.experienceMax) || 0 },
    };

    try {
      if (isEdit) {
        await jobService.update(id, payload);
        toast.success('Job updated.');
      } else {
        await jobService.create(payload);
        toast.success('Job posted successfully.');
      }
      navigate('/recruiter/jobs');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save job.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{isEdit ? 'Edit Job' : 'Post a New Job'}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="card mt-6 space-y-4 p-6">
        <FormInput label="Job Title" error={errors.title?.message} {...register('title', { required: 'Required' })} />
        <FormTextarea label="Description" error={errors.description?.message} {...register('description', { required: 'Required' })} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput label="Location" error={errors.location?.message} {...register('location', { required: 'Required' })} />
          <FormInput label="Vacancies" type="number" min={1} {...register('vacancies')} />
          <FormSelect label="Work Mode" options={WORK_MODE_OPTIONS} {...register('workMode')} />
          <FormSelect label="Employment Type" options={EMPLOYMENT_TYPE_OPTIONS} {...register('employmentType')} />
          <FormInput label="Min Salary (per annum)" type="number" {...register('salaryMin')} />
          <FormInput label="Max Salary (per annum)" type="number" {...register('salaryMax')} />
          <FormInput label="Min Experience (years)" type="number" {...register('experienceMin')} />
          <FormInput label="Max Experience (years)" type="number" {...register('experienceMax')} />
          <FormInput label="Application Deadline" type="date" error={errors.deadline?.message} {...register('deadline', { required: 'Required' })} />
        </div>

        <FormInput label="Skills (comma separated)" {...register('skills')} placeholder="React, Node.js, MongoDB" />
        <FormInput label="Benefits (comma separated)" {...register('benefits')} placeholder="Health insurance, Remote work, Stock options" />

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : isEdit ? 'Update Job' : 'Post Job'}
          </button>
          <button type="button" onClick={() => navigate('/recruiter/jobs')} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default RecruiterJobFormPage;
