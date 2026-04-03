import React from 'react';
import { 
  LayoutDashboard, 
  BarChart3, 
  History, 
  Archive, 
  Bell, 
  Settings,
  Activity,
  Video,
  Search,
  Shield,
  FileText,
  HelpCircle,
  Plus,
  LogOut
} from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Live Feed', icon: Video },
    { id: 'detections', label: 'Detections', icon: Search },
    { id: 'safety', label: 'Safety Metrics', icon: Shield },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'support', label: 'Support', icon: HelpCircle },
  ];

  return (
    <aside className="hidden md:flex flex-col h-full py-6 bg-slate-900/80 backdrop-blur-lg w-64 border-r border-slate-800/20">
      <div className="px-6 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-surface-container-high rounded-xl flex items-center justify-center">
            <Activity className="text-primary w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-100 font-bold text-sm">Node 04</p>
            <p className="text-primary text-xs font-medium">Operational</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={cn(
              "flex items-center gap-3 px-4 py-3 mx-2 rounded-lg font-sans text-sm font-medium transition-all w-[calc(100%-16px)] text-left",
              currentView === item.id 
                ? "bg-primary/10 text-primary" 
                : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
            )}
          >
            <item.icon size={18} /> {item.label}
          </button>
        ))}
      </nav>
      <div className="px-4 mt-auto">
        <button className="w-full py-3 primary-gradient text-on-primary font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 mb-6 hover:brightness-110 transition-all">
          <Plus size={18} /> New Inspection
        </button>
        <button className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-100 transition-colors font-sans text-sm font-medium w-full text-left">
          <LogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );
}

export function TopBar() {
  return (
    <header className="fixed top-0 w-full z-50 bg-slate-950/60 backdrop-blur-xl flex justify-between items-center px-8 py-4 shadow-[0_20px_40px_-12px_rgba(6,14,32,0.4)]">
      <div className="flex items-center gap-8">
        <span className="text-2xl font-black text-primary tracking-tighter font-headline">Sentinel AI</span>
        <nav className="hidden md:flex gap-6">
          <a className="font-headline tracking-tight font-semibold text-primary border-b-2 border-primary pb-1" href="#">Dashboard</a>
          <a className="font-headline tracking-tight font-semibold text-slate-400 hover:text-slate-200 transition-all" href="#">Analytics</a>
          <a className="font-headline tracking-tight font-semibold text-slate-400 hover:text-slate-200 transition-all" href="#">Logs</a>
          <a className="font-headline tracking-tight font-semibold text-slate-400 hover:text-slate-200 transition-all" href="#">Archive</a>
        </nav>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-primary font-headline tracking-tight font-semibold text-xs bg-primary/10 px-3 py-1 rounded-full">System Status: Active</span>
        <div className="flex gap-2">
          <button className="p-2 text-slate-400 hover:bg-slate-800/50 transition-all rounded-lg">
            <Bell size={20} />
          </button>
          <button className="p-2 text-slate-400 hover:bg-slate-800/50 transition-all rounded-lg">
            <Settings size={20} />
          </button>
        </div>
        <img 
          alt="User profile" 
          className="w-10 h-10 rounded-full border border-outline-variant/30" 
          src="https://api.dicebear.com/7.x/avataaars/svg?seed=Karthi" 
          referrerPolicy="no-referrer"
        />
      </div>
    </header>
  );
}
