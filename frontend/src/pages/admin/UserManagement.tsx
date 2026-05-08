import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { Users, Plus, Trash2, Shield } from 'lucide-react';
import { User } from '../../context/AuthContext';

interface UserWithDetails extends User {
  createdAt: string;
  department?: {
    id: string;
    name: string;
  };
}

const UserManagement = () => {
  const [users, setUsers] = useState<UserWithDetails[]>([]);
  const [departments, setDepartments] = useState<{id: string, name: string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('STAFF');
  const [departmentId, setDepartmentId] = useState('');
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [usersRes, deptsRes] = await Promise.all([
        apiClient.get('/admin/users'),
        apiClient.get('/admin/departments')
      ]);
      setUsers(usersRes.data);
      setDepartments(deptsRes.data);
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiClient.post('/admin/users', { 
        name, 
        email, 
        password, 
        role, 
        departmentId: departmentId || null 
      });
      setIsModalOpen(false);
      setName(''); setEmail(''); setPassword(''); setRole('STAFF'); setDepartmentId('');
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create user');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await apiClient.delete(`/admin/users/${id}`);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete');
    }
  };

  const getRoleBadge = (roleStr: string) => {
    switch(roleStr) {
      case 'SUPER_ADMIN': return <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-md text-xs font-bold">SUPER ADMIN</span>;
      case 'DEPT_ADMIN': return <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs font-bold">DEPT ADMIN</span>;
      case 'ASSET_MANAGER': return <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-md text-xs font-bold">ASSET MGR</span>;
      default: return <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded-md text-xs font-bold">STAFF</span>;
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">User Management</h1>
          <p className="text-slate-500 mt-1">Manage system access and roles.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Add User
        </button>
      </div>

      <div className="glass-panel overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-200">
              <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider">User</th>
              <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider">Role</th>
              <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider">Department</th>
              <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider">Joined</th>
              <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="p-8 text-center text-slate-500">Loading...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-slate-500">No users found.</td></tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium text-slate-800">{user.name}</div>
                        <div className="text-sm text-slate-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">{getRoleBadge(user.role)}</td>
                  <td className="p-4 text-slate-600">{user.department?.name || <span className="text-slate-400 italic">None</span>}</td>
                  <td className="p-4 text-slate-600 text-sm">{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => handleDelete(user.id)}
                      className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                      title="Delete User"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Simple Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center gap-2">
              <Shield className="text-emerald-500" />
              <h2 className="text-xl font-bold text-slate-800">Add New User</h2>
            </div>
            <form onSubmit={handleCreate} className="p-6">
              {error && <div className="mb-4 text-red-500 text-sm">{error}</div>}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} className="input-field bg-slate-50" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-field bg-slate-50" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Initial Password</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="input-field bg-slate-50" required minLength={6} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                    <select value={role} onChange={e => setRole(e.target.value)} className="input-field bg-slate-50">
                      <option value="STAFF">Staff</option>
                      <option value="ASSET_MANAGER">Asset Manager</option>
                      <option value="DEPT_ADMIN">Dept Admin</option>
                      <option value="SUPER_ADMIN">Super Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                    <select value={departmentId} onChange={e => setDepartmentId(e.target.value)} className="input-field bg-slate-50" disabled={role === 'SUPER_ADMIN'}>
                      <option value="">None</option>
                      {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="mt-8 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
