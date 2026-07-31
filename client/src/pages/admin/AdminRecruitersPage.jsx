import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Users, Check, X } from 'lucide-react';
import adminService from '../../services/adminService';
import Skeleton from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';

const AdminRecruitersPage = () => {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [reason, setReason] = useState('');

  const fetchRecruiters = async () => {
    setLoading(true);
    try {
      const { data } = await adminService.getPendingRecruiters();
      setRecruiters(data.data);
    } catch {
      setRecruiters([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRecruiters(); }, []);

  const handleApprove = async (id) => {
    try {
      await adminService.approveRecruiter(id);
      toast.success('Recruiter approved.');
      fetchRecruiters();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to approve.');
    }
  };

  const handleReject = async () => {
    if (!reason.trim()) return toast.error('Please provide a rejection reason.');
    try {
      await adminService.rejectRecruiter(rejectTarget, reason);
      toast.success('Recruiter rejected.');
      setRejectTarget(null);
      setReason('');
      fetchRecruiters();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to reject.');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pending Recruiter Approvals</h1>

      {loading ? (
        <div className="mt-6 space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : recruiters.length === 0 ? (
        <div className="mt-6"><EmptyState icon={Users} title="No pending recruiters" description="All caught up!" /></div>
      ) : (
        <div className="mt-6 space-y-3">
          {recruiters.map((r) => (
            <div key={r._id} className="card flex items-center justify-between p-5">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{r.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{r.email} · {r.phone}</p>
                <p className="text-xs text-gray-400">Registered {new Date(r.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleApprove(r._id)} className="btn-primary !px-3 !py-2"><Check className="h-4 w-4" /> Approve</button>
                <button onClick={() => setRejectTarget(r._id)} className="btn-danger !px-3 !py-2"><X className="h-4 w-4" /> Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!rejectTarget} onClose={() => setRejectTarget(null)} title="Reject Recruiter">
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for rejection..." className="input-field min-h-[100px]" />
        <div className="mt-4 flex justify-end gap-3">
          <button onClick={() => setRejectTarget(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleReject} className="btn-danger">Reject</button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminRecruitersPage;
