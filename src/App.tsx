import React from 'react';
import { Toaster } from 'react-hot-toast';
import { useStore } from './store/useStore';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import Dashboard from './components/Dashboard/Dashboard';
import Customers from './components/Customers/Customers';
import Campaigns from './components/Campaigns/Campaigns';
import LiveCalls from './components/LiveCalls/LiveCalls';
import Analytics from './components/Analytics/Analytics';

function App() {
  const { activeTab } = useStore();

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'customers':
        return <Customers />;
      case 'campaigns':
        return <Campaigns />;
      case 'live-calls':
        return <LiveCalls />;
      case 'analytics':
        return <Analytics />;
      case 'reports':
        return <div className="text-white">Reports coming soon...</div>;
      case 'settings':
        return <div className="text-white">Settings coming soon...</div>;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-auto p-6 bg-white">
            {renderActiveTab()}
          </main>
        </div>
      </div>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#ffffff',
            color: '#1f2937',
            border: '1px solid #d1d5db',
          },
        }}
      />
    </div>
  );
}

export default App;