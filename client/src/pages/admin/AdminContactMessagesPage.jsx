import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, Trash2 } from 'lucide-react';
import adminService from '../../services/adminService';
import Skeleton from '../../components/ui/Skeleton';
import Badge from '../../components/ui/Badge';

const AdminContactMessagesPage = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const { data } = await adminService.contact.list();
      setMessages(data.data);
    } catch {
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMessages(); }, []);

  const handleResolve = async (id) => {
    try {
      await adminService.contact.resolve(id);
      toast.success('Marked as resolved.');
      fetchMessages();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this message?')) return;
    try {
      await adminService.contact.remove(id);
      toast.success('Deleted.');
      fetchMessages();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete.');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Contact Messages</h1>
      {loading ? (
        <div className="mt-6 space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : (
        <div className="mt-6 space-y-3">
          {messages.map((m) => (
            <div key={m._id} className="card p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{m.name} — {m.email}</p>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{m.subject}</p>
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{m.message}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {m.isResolved ? <Badge color="success">Resolved</Badge> : (
                    <button onClick={() => handleResolve(m._id)} className="rounded-lg p-1.5 text-success-500 hover:bg-success-50 dark:hover:bg-success-500/10"><Check className="h-4 w-4" /></button>
                  )}
                  <button onClick={() => handleDelete(m._id)} className="rounded-lg p-1.5 text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-500/10"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminContactMessagesPage;
