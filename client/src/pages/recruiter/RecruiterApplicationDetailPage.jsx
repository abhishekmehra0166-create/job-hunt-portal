import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FileText, Calendar } from 'lucide-react';
import applicationService from '../../services/applicationService';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import FormInput from '../../components/ui/FormInput';
import FormTextarea from '../../components/ui/FormTextarea';

const STATUS_OPTIONS = ['under_review', 'shortlisted', 'interview_completed', 'selected', 'rejected'];
const statusColor = {
  applied: 'gray', viewed: 'brand', under_review: 'warning', shortlisted: 'brand',
  interview_scheduled: 'warning', interview_completed: 'warning', selected: 'success',
  rejected: 'danger', withdrawn: 'gray',
};
const formatLabel = (s) => s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const RecruiterApplicationDetailPage = () => {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [noteText, setNoteText] = useState('');
  const { register, handleSubmit, reset } = useForm();

  const fetchApplication = async () => {
    try {
      const { data } = await applicationService.getById(id);
      setApplication(data.data);
    } catch {
      setApplication(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApplication(); }, [id]);

  const handleStatusChange = async (status) => {
    try {
      await applicationService.updateStatus(id, { status });
      toast.success(`Status updated to ${formatLabel(status)}.`);
      fetchApplication();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status.');
    }
  };

  const onScheduleInterview = async (data) => {
    try {
      await applicationService.scheduleInterview(id, data);
      toast.success('Interview scheduled and candidate notified.');
      setShowInterviewModal(false);
      reset();
      fetchApplication();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to schedule interview.');
    }
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) return;
    try {
      await applicationService.addNote(id, noteText);
      setNoteText('');
      fetchApplication();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add note.');
    }
  };

  if (loading || !application) return null;

  return (
    <div className="max-w-3xl">
      <div className="card p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">{application.candidate?.name}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{application.candidate?.email} · {application.candidate?.phone}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Applied for: {application.job?.title}</p>
          </div>
          <Badge color={statusColor[application.status]}>{formatLabel(application.status)}</Badge>
        </div>

        <a href={application.resume?.url} target="_blank" rel="noreferrer" className="btn-secondary mt-4 inline-flex">
          <FileText className="h-4 w-4" /> View Resume
        </a>

        {application.candidate?.skills?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {application.candidate.skills.map((s) => <Badge key={s} color="gray">{s}</Badge>)}
          </div>
        )}

        {application.coverLetter && (
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-900 dark:text-white">Cover Letter</p>
            <p className="mt-1 whitespace-pre-line text-sm text-gray-600 dark:text-gray-300">{application.coverLetter}</p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2 border-t border-gray-100 pt-4 dark:border-gray-800">
          {STATUS_OPTIONS.map((status) => (
            <button key={status} onClick={() => handleStatusChange(status)} className="btn-secondary !px-3 !py-1.5 text-xs">
              {formatLabel(status)}
            </button>
          ))}
          <button onClick={() => setShowInterviewModal(true)} className="btn-primary !px-3 !py-1.5 text-xs">
            <Calendar className="h-3.5 w-3.5" /> Schedule Interview
          </button>
        </div>
      </div>

      {application.interview?.date && (
        <div className="card mt-4 p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white">Interview Details</h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            {new Date(application.interview.date).toDateString()} at {application.interview.time}
          </p>
          {application.interview.location && <p className="text-sm text-gray-600 dark:text-gray-300">{application.interview.location}</p>}
          {application.interview.meetLink && <a href={application.interview.meetLink} className="text-sm text-brand-600 hover:underline">{application.interview.meetLink}</a>}
        </div>
      )}

      {/* ---------------- Status Timeline ---------------- */}
      <div className="card mt-4 p-6">
        <h2 className="font-semibold text-gray-900 dark:text-white">Timeline</h2>
        <div className="mt-3 space-y-3">
          {application.timeline?.slice().reverse().map((t, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              <Badge color={statusColor[t.status]}>{formatLabel(t.status)}</Badge>
              <span className="text-gray-400">{new Date(t.changedAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---------------- Private Notes ---------------- */}
      <div className="card mt-4 p-6">
        <h2 className="font-semibold text-gray-900 dark:text-white">Private Notes</h2>
        <div className="mt-3 space-y-2">
          {application.recruiterNotes?.map((n, i) => (
            <div key={i} className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              {n.note}
              <p className="mt-1 text-xs text-gray-400">{new Date(n.addedAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Add a private note..." className="input-field" />
          <button onClick={handleAddNote} className="btn-secondary">Add</button>
        </div>
      </div>

      <Modal isOpen={showInterviewModal} onClose={() => setShowInterviewModal(false)} title="Schedule Interview">
        <form onSubmit={handleSubmit(onScheduleInterview)} className="space-y-4">
          <FormInput label="Date" type="date" {...register('date', { required: true })} />
          <FormInput label="Time" placeholder="10:30 AM" {...register('time', { required: true })} />
          <FormInput label="Location (optional)" {...register('location')} />
          <FormInput label="Google Meet Link (optional)" {...register('meetLink')} />
          <FormTextarea label="Message" {...register('message')} placeholder="Any instructions for the candidate..." />
          <button type="submit" className="btn-primary w-full">Schedule & Notify Candidate</button>
        </form>
      </Modal>
    </div>
  );
};

export default RecruiterApplicationDetailPage;
