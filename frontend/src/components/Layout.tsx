import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Shield, 
  LayoutDashboard, 
  History, 
  User as UserIcon, 
  Settings, 
  LogOut, 
  SlidersHorizontal 
} from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Analysis History', path: '/history', icon: History },
    { name: 'Profile Settings', path: '/profile', icon: UserIcon },
  ];

  if (user?.role === 'admin') {
    navItems.push({ name: 'Admin Terminal', path: '/admin', icon: SlidersHorizontal });
  }

  return (
    <div className="min-h-screen bg-cyber-gradient bg-grid flex text-slate-100">
      {/* Sidebar Panel */}
      <aside className="w-64 glass-panel border-r border-cyber-border hidden md:flex flex-col justify-between shrink-0">
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-cyber-border flex items-center space-x-3">
            <div className="bg-cyan-500/10 p-2 rounded-lg border border-cyan-500/30">
              <Shield className="h-6 w-6 text-cyber-cyan animate-pulse" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-wider font-mono-cyber text-cyber-cyan cyber-glow-cyan">
                DEEP_SHIELD
              </h1>
              <span className="text-[10px] uppercase tracking-widest text-slate-400 font-mono-cyber">
                AI_SEC_ONLINE
              </span>
            </div>
          </div>

          {/* Nav links */}
          <nav className="mt-8 px-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium tracking-wide transition-all duration-200 ${
                    isActive 
                      ? 'bg-cyan-500/10 text-cyber-cyan border-l-2 border-cyber-cyan' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/20'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? 'text-cyber-cyan' : 'text-slate-400'}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Card footer */}
        <div className="p-4 border-t border-cyber-border bg-slate-900/20">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-cyan-500 to-emerald-500 flex items-center justify-center font-bold text-sm text-cyber-dark font-mono-cyber">
              {user?.name.substring(0, 2).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-semibold truncate">{user?.name}</h4>
              <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
              <span className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[8px] uppercase tracking-wider font-mono-cyber font-semibold ${
                user?.role === 'admin' 
                  ? 'bg-rose-500/10 text-cyber-crimson border border-rose-500/20' 
                  : 'bg-emerald-500/10 text-cyber-emerald border border-emerald-500/20'
              }`}>
                {user?.role}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-slate-800/40 hover:bg-rose-500/10 hover:text-cyber-crimson hover:border-rose-500/20 border border-slate-700/30 rounded-lg text-xs font-medium text-slate-400 transition-all duration-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Terminate Session</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Mobile Header */}
        <header className="md:hidden glass-panel border-b border-cyber-border py-4 px-6 flex justify-between items-center z-50 shrink-0">
          <div className="flex items-center space-x-3">
            <Shield className="h-6 w-6 text-cyber-cyan animate-pulse" />
            <h1 className="font-bold text-base font-mono-cyber text-cyber-cyan">DEEP_SHIELD</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <Link to="/profile" className="text-slate-400 hover:text-slate-200">
              <UserIcon className="h-5 w-5" />
            </Link>
            <button onClick={handleLogout} className="text-slate-400 hover:text-cyber-crimson">
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Page contents */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
