import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Building2, Check, X } from 'lucide-react';
import adminService from '../../services/adminService';
import Skeleton from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';

const AdminCompaniesPage = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [reason, setReason] = useState('');

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const { data } = await adminService.getPendingCompanies();
      setCompanies(data.data);
    } catch {
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCompanies(); }, []);

  const handleVerify = async (id) => {
    try {
      await adminService.verifyCompany(id);
      toast.success('Company verified.');
      fetchCompanies();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to verify.');
    }
  };

  const handleReject = async () => {
    if (!reason.trim()) return toast.error('Please provide a rejection reason.');
    try {
      await adminService.rejectCompany(rejectTarget, reason);
      toast.success('Company rejected.');
      setRejectTarget(null);
      setReason('');
      fetchCompanies();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to reject.');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pending Company Verifications</h1>

      {loading ? (
        <div className="mt-6 space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : companies.length === 0 ? (
        <div className="mt-6"><EmptyState icon={Building2} title="No pending companies" description="All caught up!" /></div>
      ) : (
        <div className="mt-6 space-y-3">
          {companies.map((c) => (
            <div key={c._id} className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{c.name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{c.industry} · {c.recruiter?.email}</p>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{c.description}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button onClick={() => handleVerify(c._id)} className="btn-primary !px-3 !py-2"><Check className="h-4 w-4" /> Verify</button>
                  <button onClick={() => setRejectTarget(c._id)} className="btn-danger !px-3 !py-2"><X className="h-4 w-4" /> Reject</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!rejectTarget} onClose={() => setRejectTarget(null)} title="Reject Company">
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for rejection..." className="input-field min-h-[100px]" />
        <div className="mt-4 flex justify-end gap-3">
          <button onClick={() => setRejectTarget(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleReject} className="btn-danger">Reject</button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminCompaniesPage;
