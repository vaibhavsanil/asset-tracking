import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { Building2, Plus, Trash2 } from 'lucide-react';

interface Department {
  id: string;
  name: string;
  location: string;
  _count?: {
    users: number;
    assets: number;
  };
}

const DepartmentManagement = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');

  const fetchDepartments = async () => {
    try {
      const res = await apiClient.get('/admin/departments');
      setDepartments(res.data);
    } catch (err) {
      console.error('Failed to fetch departments', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiClient.post('/admin/departments', { name, location });
      setIsModalOpen(false);
      setName('');
      setLocation('');
      fetchDepartments();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create department');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return;
    try {
      await apiClient.delete(`/admin/departments/${id}`);
      fetchDepartments();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Department Management</h1>
          <p className="text-slate-500 mt-1">Configure and manage organizational units.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Add Department
        </button>
      </div>

      <div className="glass-panel overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-200">
              <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider">Department Name</th>
              <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider">Location</th>
              <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider text-center">Users</th>
              <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider text-center">Assets</th>
              <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="p-8 text-center text-slate-500">Loading...</td></tr>
            ) : departments.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-slate-500">No departments configured.</td></tr>
            ) : (
              departments.map((dept) => (
                <tr key={dept.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  <td className="p-4 font-medium text-slate-800 flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-emerald-100 text-emerald-600 flex items-center justify-center">
                      <Building2 size={16} />
                    </div>
                    {dept.name}
                  </td>
                  <td className="p-4 text-slate-600">{dept.location}</td>
                  <td className="p-4 text-center">
                    <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-slate-600 bg-slate-100 rounded-full">
                      {dept._count?.users || 0}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-blue-600 bg-blue-100 rounded-full">
                      {dept._count?.assets || 0}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => handleDelete(dept.id)}
                      className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                      title="Delete Department"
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
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">Add New Department</h2>
            </div>
            <form onSubmit={handleCreate} className="p-6">
              {error && <div className="mb-4 text-red-500 text-sm">{error}</div>}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                  <input 
                    type="text" 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    className="input-field bg-slate-50" 
                    required 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                  <input 
                    type="text" 
                    value={location} 
                    onChange={e => setLocation(e.target.value)} 
                    className="input-field bg-slate-50" 
                    required 
                  />
                </div>
              </div>
              <div className="mt-8 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentManagement;
