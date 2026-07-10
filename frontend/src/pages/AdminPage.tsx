import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  Database, 
  ShieldAlert, 
  Cpu, 
  Trash2, 
  AlertTriangle,
  Activity,
  UserCheck
} from 'lucide-react';

interface AdminStats {
  total_users: number;
  total_predictions: number;
  real_count: number;
  fake_count: number;
  avg_confidence: number;
  avg_processing_time: number;
  recent_uploads: Array<{
    id: string;
    filename: string;
    prediction: string;
    confidence: number;
    created_at: string;
    user_email: string;
  }>;
}

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

export const AdminPage: React.FC = () => {
  const { user: currentAdmin } = useAuth();
  
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [usersList, setUsersList] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAdminData = async () => {
    try {
      const statsRes = await axios.get('/api/v1/admin/stats');
      const usersRes = await axios.get('/api/v1/admin/users');
      setStats(statsRes.data);
      setUsersList(usersRes.data);
    } catch (err) {
      console.error('Error fetching admin dashboard data', err);
      setErrorMsg('Failed to establish terminal communication with admin services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleDeleteUser = async (id: string) => {
    if (id === currentAdmin?.id) {
      alert('Security lock: Administrators cannot delete their own terminals.');
      return;
    }
    
    if (!window.confirm('WARNING: Are you sure you want to terminate this operator profile? All associated prediction logs will be purged.')) {
      return;
    }

    try {
      await axios.delete(`/api/v1/admin/users/${id}`);
      fetchAdminData();
    } catch (err) {
      console.error('Error deleting user', err);
      alert('Failed to delete user.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-cyber-cyan font-mono-cyber">
        <Activity className="h-10 w-10 animate-spin mb-4" />
        <span>CONNECTING TO SECURITY DATABASE...</span>
      </div>
    );
  }

  // Calculate percentages for SVG chart
  const totalPreds = stats?.total_predictions || 0;
  const realPercent = totalPreds > 0 ? ((stats?.real_count || 0) / totalPreds) * 100 : 50;
  const fakePercent = totalPreds > 0 ? ((stats?.fake_count || 0) / totalPreds) * 100 : 50;

  return (
    <div className="space-y-8 font-mono-cyber">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-cyber-crimson tracking-wider flex items-center space-x-2">
          <Database className="h-5 w-5 text-cyber-crimson animate-pulse" />
          <span>ADMIN_SECURITY_TERMINAL</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          ROOT ACCESS CONTROL, GLOBAL ANALYTICS DIAGNOSTIC PORTAL
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-start space-x-3 text-xs text-cyber-crimson">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Admin stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'GLOBAL OPERATORS', value: stats?.total_users || 0, icon: Users, color: 'text-cyber-cyan' },
          { label: 'TOTAL ANALYSES RUN', value: stats?.total_predictions || 0, icon: Database, color: 'text-sky-400' },
          { label: 'AUTHENTIC DETECTS', value: stats?.real_count || 0, icon: UserCheck, color: 'text-cyber-emerald' },
          { label: 'DEEPFAKES DETECTS', value: stats?.fake_count || 0, icon: ShieldAlert, color: 'text-cyber-crimson' }
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="glass-panel p-5 rounded-xl border border-cyber-border">
              <span className="text-[10px] uppercase tracking-widest text-slate-400">{stat.label}</span>
              <div className="flex items-center justify-between mt-2">
                <h3 className="text-2xl font-bold">{stat.value}</h3>
                <Icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Global Logs section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 columns: User list and Recent Global Uploads */}
        <div className="lg:col-span-2 space-y-8">
          {/* User management table */}
          <div className="glass-panel rounded-xl border border-cyber-border overflow-hidden">
            <h3 className="text-xs font-bold tracking-widest text-cyber-cyan p-5 bg-slate-900/20 border-b border-cyber-border uppercase">
              REGISTERED_OPERATOR_TERMINALS
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/40 border-b border-cyber-border text-slate-400 uppercase tracking-widest text-[9px]">
                  <tr>
                    <th className="py-4 px-6">Name</th>
                    <th className="py-4 px-4">Gateway Email</th>
                    <th className="py-4 px-4">Privilege</th>
                    <th className="py-4 px-4">Joined Date</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyber-border/40 text-slate-300">
                  {usersList.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-900/20 transition-colors">
                      <td className="py-4 px-6 font-semibold text-slate-100">{u.name}</td>
                      <td className="py-4 px-4">{u.email}</td>
                      <td className="py-4 px-4">
                        <span className={`px-2 py-0.5 rounded border text-[9px] uppercase font-bold ${
                          u.role === 'admin' 
                            ? 'bg-rose-500/10 text-cyber-crimson border-rose-500/20' 
                            : 'bg-cyan-500/10 text-cyber-cyan border-cyan-500/20'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-4 px-4">{new Date(u.created_at).toLocaleDateString()}</td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          disabled={u.id === currentAdmin?.id}
                          className="p-1.5 bg-slate-850 hover:bg-rose-500/10 text-slate-400 hover:text-cyber-crimson rounded disabled:opacity-20"
                          title="Purge Operator Profile"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Global log stream */}
          <div className="glass-panel rounded-xl border border-cyber-border overflow-hidden">
            <h3 className="text-xs font-bold tracking-widest text-cyber-cyan p-5 bg-slate-900/20 border-b border-cyber-border uppercase">
              GLOBAL_ANALYSIS_STREAM
            </h3>
            
            <div className="p-4 space-y-3">
              {stats?.recent_uploads.length === 0 ? (
                <p className="text-center py-6 text-slate-500 text-xs">NO GLOBAL TRAFFIC RECORDED</p>
              ) : (
                stats?.recent_uploads.map((upload) => (
                  <div key={upload.id} className="p-3 bg-slate-950/40 border border-cyber-border/40 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-slate-200 truncate">{upload.filename}</span>
                        <span className="text-[10px] text-slate-500">by {upload.user_email}</span>
                      </div>
                      <span className="text-[9px] text-slate-500">{new Date(upload.created_at).toLocaleString()}</span>
                    </div>
                    
                    <div className="flex items-center space-x-3 shrink-0">
                      <span className={`inline-block px-2 py-0.5 rounded border uppercase font-bold text-[9px] ${
                        upload.prediction === 'Fake' 
                          ? 'bg-rose-500/10 text-cyber-crimson border-rose-500/20' 
                          : 'bg-emerald-500/10 text-cyber-emerald border-emerald-500/20'
                      }`}>
                        {upload.prediction}
                      </span>
                      <span className="font-semibold text-slate-350">{(upload.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right 1 column: Graphical breakdown widget */}
        <div className="space-y-6">
          {/* Authentic vs fake ratio graph */}
          <div className="glass-panel p-5 rounded-xl border border-cyber-border">
            <h3 className="text-xs font-bold tracking-widest text-cyber-cyan mb-6 uppercase border-b border-cyber-border pb-3">
              CLASSIFICATION_RATIO
            </h3>

            {totalPreds === 0 ? (
              <div className="py-12 text-center text-slate-500 text-xs">NO DATA PACKETS SUBMITTED FOR COMPILATION</div>
            ) : (
              <div className="space-y-6">
                {/* Custom SVG Pie Donut Chart */}
                <div className="flex justify-center relative items-center">
                  <svg width="160" height="160" viewBox="0 0 36 36" className="transform -rotate-90">
                    <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="rgba(15, 23, 42, 0.6)" strokeWidth="3" />
                    
                    {/* Real Arc */}
                    <circle 
                      cx="18" 
                      cy="18" 
                      r="15.915" 
                      fill="transparent" 
                      stroke="#10b981" 
                      strokeWidth="3.2" 
                      strokeDasharray={`${realPercent} ${100 - realPercent}`} 
                      strokeDashoffset="0"
                    />
                    
                    {/* Fake Arc */}
                    <circle 
                      cx="18" 
                      cy="18" 
                      r="15.915" 
                      fill="transparent" 
                      stroke="#f43f5e" 
                      strokeWidth="3.2" 
                      strokeDasharray={`${fakePercent} ${100 - fakePercent}`} 
                      strokeDashoffset={`${-realPercent}`}
                    />
                  </svg>
                  
                  {/* Central statistics */}
                  <div className="absolute text-center">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest">DEEPFAKES</span>
                    <p className="text-xl font-bold text-cyber-crimson">{fakePercent.toFixed(0)}%</p>
                  </div>
                </div>

                {/* Legend */}
                <div className="space-y-3 border-t border-cyber-border/40 pt-4 text-[11px]">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <span className="h-2.5 w-2.5 rounded bg-cyber-emerald" />
                      <span className="text-slate-400">Authentic Files</span>
                    </div>
                    <span className="font-semibold text-slate-200">{stats?.real_count} ({realPercent.toFixed(1)}%)</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <span className="h-2.5 w-2.5 rounded bg-cyber-crimson" />
                      <span className="text-slate-400">Deepfake Alterations</span>
                    </div>
                    <span className="font-semibold text-slate-200">{stats?.fake_count} ({fakePercent.toFixed(1)}%)</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Technical metadata statistics */}
          <div className="glass-panel p-5 rounded-xl border border-cyber-border space-y-4">
            <h3 className="text-xs font-bold tracking-widest text-cyber-cyan uppercase border-b border-cyber-border pb-3">
              PIPELINE_DIAGNOSTICS
            </h3>

            <div className="space-y-3 text-[11px] text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-500">AVERAGE INFERENCE CONFIDENCE:</span>
                <span className="font-semibold text-cyber-cyan font-mono-cyber">
                  {((stats?.avg_confidence || 0.85) * 100).toFixed(1)}%
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-slate-500">AVERAGE CLASSIFIER LATENCY:</span>
                <span className="font-semibold text-cyber-cyan font-mono-cyber">
                  {stats?.avg_processing_time.toFixed(3)}s
                </span>
              </div>

              <div className="p-3 bg-slate-900/40 border border-cyber-border rounded-lg text-[10px] text-slate-400">
                <h5 className="font-bold text-slate-300 mb-1">SYSTEM_STATUS_INFO</h5>
                Convolutional networks are executing correctly under nominal load conditions. GPU acceleration is bypassed, running CPU-based prediction pipelines.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
