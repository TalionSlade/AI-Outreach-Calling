import React from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/useStore';
import { 
  ChartBarIcon,
  UsersIcon,
  MegaphoneIcon,
  PhoneIcon,
  DocumentChartBarIcon,
  CogIcon,
  HomeIcon
} from '@heroicons/react/24/outline';
import clsx from 'clsx';

const navigation = [
  { name: 'Dashboard', id: 'dashboard', icon: HomeIcon },
  { name: 'Customers', id: 'customers', icon: UsersIcon },
  { name: 'Campaigns', id: 'campaigns', icon: MegaphoneIcon },
  { name: 'Live Calls', id: 'live-calls', icon: PhoneIcon },
  { name: 'Analytics', id: 'analytics', icon: ChartBarIcon },
  { name: 'Reports', id: 'reports', icon: DocumentChartBarIcon },
  { name: 'Settings', id: 'settings', icon: CogIcon },
];

export default function Sidebar() {
  const { activeTab, setActiveTab } = useStore();

  return (
    <div className="flex flex-col w-64 bg-white border-r border-gray-200 shadow-sm">
      <div className="flex-1 flex flex-col pt-5 pb-4">
        {/* Logo */}
        <div className="flex items-center flex-shrink-0 px-6 mb-8">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center shadow-sm">
              <PhoneIcon className="h-5 w-5 text-white" />
            </div>
            <span className="ml-3 text-xl font-bold text-gray-900">CallCenter AI</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-5 flex-1 px-3 space-y-2">
          {navigation.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <motion.button
                key={item.name}
                onClick={() => setActiveTab(item.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={clsx(
                  'group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 w-full',
                  isActive
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                )}
              >
                <item.icon
                  className={clsx(
                    'mr-3 flex-shrink-0 h-5 w-5 transition-colors duration-200',
                    isActive ? 'text-white' : 'text-gray-500 group-hover:text-gray-700'
                  )}
                />
                {item.name}
                
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute right-0 w-1 h-8 bg-red-600 rounded-l-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Status Indicator */}
        <div className="px-6 py-4 border-t border-slate-800">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            <span className="ml-3 text-sm text-slate-400">System Operational</span>
          </div>
        </div>
      </div>
    </div>
  );
}