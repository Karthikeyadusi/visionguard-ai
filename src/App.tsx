/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import Detections from './components/Detections';
import LandingPage from './components/LandingPage';
import { Sidebar, TopBar } from './components/Navigation';
import { Activity } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<'landing' | 'dashboard'>('landing');
  const [dashboardView, setDashboardView] = useState('dashboard');

  if (view === 'landing') {
    return <LandingPage onEnter={() => setView('dashboard')} />;
  }

  return (
    <div className="flex flex-col h-screen bg-background text-on-background">
      <TopBar />
      <div className="flex pt-20 h-full overflow-hidden">
        <Sidebar currentView={dashboardView} onViewChange={setDashboardView} />
        <main className="flex-1 overflow-hidden flex flex-col">
          {dashboardView === 'dashboard' && <Dashboard />}
          {dashboardView === 'detections' && <Detections />}
          {dashboardView !== 'dashboard' && dashboardView !== 'detections' && (
            <div className="flex-1 flex items-center justify-center text-on-surface-variant">
              <div className="text-center">
                <Activity className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p className="text-xl font-headline font-bold uppercase tracking-widest opacity-40">
                  {dashboardView} View
                </p>
                <p className="mt-2 text-sm">This module is currently under maintenance or development.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
