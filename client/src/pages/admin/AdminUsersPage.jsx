import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Ban, CheckCircle, Trash2 } from 'lucide-react';
import adminService from '../../services/adminService';
import Skeleton from '../../components/ui/Skeleton';
import Badge from '../../components/ui/Badge';
import FormSelect from '../../components/ui/FormSelect';

const ROLE_OPTIONS = [
  { value: '', label: 'All Roles' },
  { value: 'candidate', label: 'Candidate' },
  { value: 'recruiter', label: 'Recruiter' },
];

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await adminService.getAllUsers({ role: role || undefined });
      setUsers(data.data);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [role]);

  const handleBlock = async (id) => {
    const reason = prompt('Reason for blocking this user:');
    if (!reason) return;
    try {
      await adminService.blockUser(id, reason);
      toast.success('User blocked.');
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to block.');
    }
  };

  const handleUnblock = async (id) => {
    try {
      await adminService.unblockUser(id);
      toast.success('User unblocked.');
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to unblock.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this user permanently?')) return;
    try {
      await adminService.deleteUser(id);
      toast.success('User deleted.');
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete.');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Users</h1>
        <div className="w-48"><FormSelect options={ROLE_OPTIONS} value={role} onChange={(e) => setRole(e.target.value)} /></div>
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-500 dark:bg-gray-900 dark:text-gray-400">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {users.map((u) => (
                <tr key={u._id} className="bg-white dark:bg-gray-900">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{u.name}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{u.email}</td>
                  <td className="px-4 py-3 capitalize text-gray-500 dark:text-gray-400">{u.role}</td>
                  <td className="px-4 py-3">
                    {u.isBlocked ? <Badge color="danger">Blocked</Badge> : <Badge color="success">Active</Badge>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {u.isBlocked ? (
                        <button onClick={() => handleUnblock(u._id)} className="rounded-lg p-1.5 text-success-500 hover:bg-success-50 dark:hover:bg-success-500/10"><CheckCircle className="h-4 w-4" /></button>
                      ) : (
                        <button onClick={() => handleBlock(u._id)} className="rounded-lg p-1.5 text-warning-500 hover:bg-warning-50 dark:hover:bg-warning-500/10"><Ban className="h-4 w-4" /></button>
                      )}
                      <button onClick={() => handleDelete(u._id)} className="rounded-lg p-1.5 text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-500/10"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
