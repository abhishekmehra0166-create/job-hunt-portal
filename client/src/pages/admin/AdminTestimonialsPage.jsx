import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import adminService from '../../services/adminService';
import FormInput from '../../components/ui/FormInput';
import FormTextarea from '../../components/ui/FormTextarea';
import Modal from '../../components/ui/Modal';
import Skeleton from '../../components/ui/Skeleton';

const AdminTestimonialsPage = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { register, handleSubmit, reset } = useForm();

  const fetchAll = async () => {
    setLoading(true);
    try {
      const { data } = await adminService.testimonials.listAll();
      setTestimonials(data.data);
    } catch {
      setTestimonials([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const openCreate = () => { setEditing(null); reset({ name: '', designation: '', company: '', message: '', rating: 5 }); setModalOpen(true); };
  const openEdit = (t) => { setEditing(t); reset(t); setModalOpen(true); };

  const onSubmit = async (data) => {
    try {
      if (editing) {
        await adminService.testimonials.update(editing._id, data);
        toast.success('Testimonial updated.');
      } else {
        await adminService.testimonials.create(data);
        toast.success('Testimonial created.');
      }
      setModalOpen(false);
      fetchAll();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this testimonial?')) return;
    try {
      await adminService.testimonials.remove(id);
      toast.success('Deleted.');
      fetchAll();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete.');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Testimonials</h1>
        <button onClick={openCreate} className="btn-primary"><Plus className="h-4 w-4" /> Add Testimonial</button>
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : (
        <div className="mt-6 space-y-3">
          {testimonials.map((t) => (
            <div key={t._id} className="card flex items-start justify-between p-4">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{t.name} — {t.designation} at {t.company}</p>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{t.message}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button onClick={() => openEdit(t)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"><Edit2 className="h-4 w-4" /></button>
                <button onClick={() => handleDelete(t._id)} className="rounded-lg p-1.5 text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-500/10"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Testimonial' : 'Add Testimonial'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput label="Name" {...register('name', { required: true })} />
          <FormInput label="Designation" {...register('designation')} />
          <FormInput label="Company" {...register('company')} />
          <FormTextarea label="Message" {...register('message', { required: true })} />
          <FormInput label="Rating (1-5)" type="number" min={1} max={5} {...register('rating')} />
          <button type="submit" className="btn-primary w-full">Save</button>
        </form>
      </Modal>
    </div>
  );
};

export default AdminTestimonialsPage;
