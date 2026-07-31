import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import adminService from '../../services/adminService';
import FormInput from '../../components/ui/FormInput';
import FormTextarea from '../../components/ui/FormTextarea';
import Modal from '../../components/ui/Modal';
import Skeleton from '../../components/ui/Skeleton';

const AdminFaqsPage = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { register, handleSubmit, reset } = useForm();

  const fetchAll = async () => {
    setLoading(true);
    try {
      const { data } = await adminService.faqs.listAll();
      setFaqs(data.data);
    } catch {
      setFaqs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const openCreate = () => { setEditing(null); reset({ question: '', answer: '', category: 'general' }); setModalOpen(true); };
  const openEdit = (f) => { setEditing(f); reset(f); setModalOpen(true); };

  const onSubmit = async (data) => {
    try {
      if (editing) {
        await adminService.faqs.update(editing._id, data);
        toast.success('FAQ updated.');
      } else {
        await adminService.faqs.create(data);
        toast.success('FAQ created.');
      }
      setModalOpen(false);
      fetchAll();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this FAQ?')) return;
    try {
      await adminService.faqs.remove(id);
      toast.success('Deleted.');
      fetchAll();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete.');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">FAQ Management</h1>
        <button onClick={openCreate} className="btn-primary"><Plus className="h-4 w-4" /> Add FAQ</button>
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : (
        <div className="mt-6 space-y-3">
          {faqs.map((f) => (
            <div key={f._id} className="card flex items-start justify-between p-4">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{f.question}</p>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{f.answer}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button onClick={() => openEdit(f)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"><Edit2 className="h-4 w-4" /></button>
                <button onClick={() => handleDelete(f._id)} className="rounded-lg p-1.5 text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-500/10"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit FAQ' : 'Add FAQ'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput label="Question" {...register('question', { required: true })} />
          <FormTextarea label="Answer" {...register('answer', { required: true })} />
          <FormInput label="Category" {...register('category')} />
          <button type="submit" className="btn-primary w-full">Save</button>
        </form>
      </Modal>
    </div>
  );
};

export default AdminFaqsPage;
