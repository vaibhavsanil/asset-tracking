import React from 'react';
import { useAuth } from '../../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800 mb-2">Dashboard</h1>
      <p className="text-slate-500 mb-8">Welcome back, {user?.name}</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Assets</h3>
          <p className="text-4xl font-bold text-slate-800 mt-2">0</p>
        </div>
        <div className="glass-panel p-6">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Pending Transfers</h3>
          <p className="text-4xl font-bold text-emerald-500 mt-2">0</p>
        </div>
        <div className="glass-panel p-6">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">System Status</h3>
          <p className="text-xl font-bold text-emerald-500 mt-2">Operational</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
