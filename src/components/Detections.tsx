import React from 'react';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  Filter,
  Download,
  Search,
  Activity
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

const detections = [
  { id: 'DET-001', type: 'Structural', severity: 'High', status: 'Pending', time: '14:28:41', date: '2026-04-03', location: 'Gate 04-B', description: 'Major dent detected in left panel' },
  { id: 'DET-002', type: 'Security', severity: 'Critical', status: 'Resolved', time: '13:15:22', date: '2026-04-03', location: 'Gate 02-A', description: 'Seal mismatch detected' },
  { id: 'DET-003', type: 'Structural', severity: 'Low', status: 'Archived', time: '11:04:10', date: '2026-04-03', location: 'Gate 04-B', description: 'Surface oxidation (rust) detected' },
  { id: 'DET-004', type: 'Safety', severity: 'Medium', status: 'Pending', time: '09:45:33', date: '2026-04-03', location: 'Gate 01-C', description: 'Hazardous material label missing' },
  { id: 'DET-005', type: 'Structural', severity: 'High', status: 'Pending', time: '08:22:15', date: '2026-04-03', location: 'Gate 04-B', description: 'Structural integrity compromised' },
];

export default function Detections() {
  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="font-headline text-3xl font-extrabold tracking-tight text-on-background">Detections Log</h1>
          <p className="text-on-surface-variant font-sans mt-1">Real-time anomaly tracking and resolution history</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
            <input 
              type="text" 
              placeholder="Search detections..." 
              className="pl-10 pr-4 py-2 bg-surface-container-low border border-outline-variant/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 w-64"
            />
          </div>
          <button className="p-2 bg-surface-container-low border border-outline-variant/20 rounded-xl hover:bg-surface-container-high transition-all">
            <Filter className="w-5 h-5 text-on-surface-variant" />
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-xl text-sm font-bold uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      <div className="bg-surface-container-low rounded-xxl border border-outline-variant/10 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-high/50 border-b border-outline-variant/10">
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">ID</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Type</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Severity</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Timestamp</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Location</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/5">
              {detections.map((det) => (
                <motion.tr 
                  key={det.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.02)' }}
                  className="group cursor-pointer"
                >
                  <td className="px-6 py-4">
                    <span className="text-sm font-mono font-bold text-primary">{det.id}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-on-surface-variant" />
                      <span className="text-sm font-medium">{det.type}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter",
                      det.severity === 'High' && "bg-error/10 text-error",
                      det.severity === 'Critical' && "bg-error text-on-error shadow-[0_0_10px_rgba(255,180,171,0.3)]",
                      det.severity === 'Medium' && "bg-secondary/10 text-secondary",
                      det.severity === 'Low' && "bg-primary/10 text-primary",
                    )}>
                      {det.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {det.status === 'Pending' && <Clock className="w-4 h-4 text-secondary animate-pulse" />}
                      {det.status === 'Resolved' && <CheckCircle2 className="w-4 h-4 text-primary" />}
                      {det.status === 'Archived' && <AlertTriangle className="w-4 h-4 text-on-surface-variant" />}
                      <span className="text-sm text-on-surface-variant">{det.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm">
                      <p className="font-medium">{det.time}</p>
                      <p className="text-[10px] text-on-surface-variant">{det.date}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-on-surface-variant">{det.location}</span>
                  </td>
                  <td className="px-6 py-4">
                    <button className="p-2 hover:bg-primary/10 rounded-lg transition-all group-hover:translate-x-1">
                      <ChevronRight className="w-5 h-5 text-on-surface-variant group-hover:text-primary" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface-container-low p-6 rounded-xxl border border-outline-variant/10">
          <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">Total Detections</p>
          <p className="text-3xl font-black font-headline">1,284</p>
          <div className="mt-4 flex items-center gap-2 text-xs text-primary">
            <Activity className="w-4 h-4" />
            <span>+12% from last month</span>
          </div>
        </div>
        <div className="bg-surface-container-low p-6 rounded-xxl border border-outline-variant/10">
          <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">Resolution Rate</p>
          <p className="text-3xl font-black font-headline">94.2%</p>
          <div className="mt-4 flex items-center gap-2 text-xs text-secondary">
            <CheckCircle2 className="w-4 h-4" />
            <span>Target: 98.0%</span>
          </div>
        </div>
        <div className="bg-surface-container-low p-6 rounded-xxl border border-outline-variant/10">
          <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">Avg. Response Time</p>
          <p className="text-3xl font-black font-headline">4.2m</p>
          <div className="mt-4 flex items-center gap-2 text-xs text-on-surface-variant">
            <Clock className="w-4 h-4" />
            <span>-30s from yesterday</span>
          </div>
        </div>
      </div>
    </div>
  );
}
