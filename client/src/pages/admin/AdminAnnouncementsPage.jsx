import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import adminService from '../../services/adminService';
import FormInput from '../../components/ui/FormInput';
import FormTextarea from '../../components/ui/FormTextarea';
import Modal from '../../components/ui/Modal';
import Skeleton from '../../components/ui/Skeleton';

const AdminAnnouncementsPage = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const { register, handleSubmit, reset, watch } = useForm({ defaultValues: { targetRoles: ['candidate', 'recruiter'] } });

  const fetchAll = async () => {
    setLoading(true);
    try {
      const { data } = await adminService.announcements.listAll();
      setAnnouncements(data.data);
    } catch {
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const onSubmit = async (data) => {
    try {
      await adminService.announcements.create({ ...data, targetRoles: Array.isArray(data.targetRoles) ? data.targetRoles : [data.targetRoles] });
      toast.success('Announcement sent.');
      setModalOpen(false);
      reset();
      fetchAll();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this announcement?')) return;
    try {
      await adminService.announcements.remove(id);
      toast.success('Deleted.');
      fetchAll();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete.');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Announcements</h1>
        <button onClick={() => setModalOpen(true)} className="btn-primary"><Plus className="h-4 w-4" /> Broadcast</button>
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : (
        <div className="mt-6 space-y-3">
          {announcements.map((a) => (
            <div key={a._id} className="card flex items-start justify-between p-4">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{a.title}</p>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{a.message}</p>
                <p className="mt-1 text-xs text-gray-400">To: {a.targetRoles?.join(', ') || 'Everyone'}</p>
              </div>
              <button onClick={() => handleDelete(a._id)} className="rounded-lg p-1.5 text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-500/10"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Announcement">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput label="Title" {...register('title', { required: true })} />
          <FormTextarea label="Message" {...register('message', { required: true })} />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Target Audience</label>
            <div className="flex gap-4 text-sm text-gray-600 dark:text-gray-300">
              <label className="flex items-center gap-2"><input type="checkbox" value="candidate" {...register('targetRoles')} /> Candidates</label>
              <label className="flex items-center gap-2"><input type="checkbox" value="recruiter" {...register('targetRoles')} /> Recruiters</label>
            </div>
          </div>
          <button type="submit" className="btn-primary w-full">Send Announcement</button>
        </form>
      </Modal>
    </div>
  );
};

export default AdminAnnouncementsPage;
