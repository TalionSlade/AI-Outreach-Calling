import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/useStore';
import MetricCard from './MetricCard';
import CallStatusChart from './CallStatusChart';
import LiveCallFeed from './LiveCallFeed';
import CallModal from '../CallModal/CallModal';
import CallTestButton from '../Testing/CallTestButton';
import apiClient from '../../services/api';
import { 
  PhoneIcon,
  CheckCircleIcon,
  ClockIcon,
  CurrencyDollarIcon,
  ArrowTrendingUpIcon
} from '@heroicons/react/24/outline';

export default function Dashboard() {
  const { dashboardMetrics, setDashboardMetrics } = useStore();
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboardData();
    
    // Connect to WebSocket for real-time updates
    apiClient.connectWebSocket(handleWebSocketMessage);
    
    // Set up periodic refresh
    const interval = setInterval(loadDashboardData, 30000); // Refresh every 30 seconds
    
    return () => {
      clearInterval(interval);
      apiClient.disconnectWebSocket();
    };
  }, []);

  const loadDashboardData = async () => {
    try {
      const metrics = await apiClient.getDashboardMetrics();
      setDashboardMetrics(metrics);
      setError('');
    } catch (error) {
      console.error('Failed to load dashboard metrics:', error);
      setError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWebSocketMessage = (message: any) => {
    switch (message.type) {
      case 'call_queued':
      case 'call_status_update':
      case 'call_completed':
        // Refresh metrics when calls are updated
        loadDashboardData();
        break;
      case 'metrics_update':
        if (message.data) {
          setDashboardMetrics(message.data);
        }
        break;
    }
  };

  const handleCallInitiated = (callData: any) => {
    console.log('📞 Call initiated:', callData);
    // The WebSocket will handle real-time updates
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m ${seconds % 60}s`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <ClockIcon className="h-8 w-8 text-gray-400 mx-auto animate-spin mb-2" />
          <p className="text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
          <button 
            onClick={loadDashboardData}
            className="mt-2 text-red-600 hover:text-red-800 font-medium"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Monitor your call center performance in real-time</p>
        </div>
        <div className="flex items-center space-x-3">
          <CallTestButton />
          <button
            onClick={() => setIsCallModalOpen(true)}
            className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium shadow-sm hover:bg-red-700 transition-colors flex items-center space-x-2"
          >
            <PhoneIcon className="h-4 w-4" />
            <span>Make Call</span>
          </button>
          <div className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium border">
            Last updated: just now
          </div>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Calls Today"
          value={dashboardMetrics.totalCallsToday}
          subtitle="calls"
          trend={{ direction: 'up', percentage: 12 }}
          icon={<PhoneIcon className="h-5 w-5" />}
          delay={0.1}
        />
        <MetricCard
          title="Success Rate"
          value={`${dashboardMetrics.successRate}%`}
          trend={{ direction: 'up', percentage: 5 }}
          icon={<CheckCircleIcon className="h-5 w-5" />}
          delay={0.2}
        />
        <MetricCard
          title="Avg Duration"
          value={formatDuration(dashboardMetrics.avgDuration)}
          trend={{ direction: 'down', percentage: 8 }}
          icon={<ClockIcon className="h-5 w-5" />}
          delay={0.3}
        />
        <MetricCard
          title="Revenue Impact"
          value={formatCurrency(dashboardMetrics.revenueImpact)}
          trend={{ direction: 'up', percentage: 18 }}
          icon={<CurrencyDollarIcon className="h-5 w-5" />}
          delay={0.4}
        />
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-gray-900">This Week</h3>
            <ArrowTrendingUpIcon className="h-4 w-4 text-green-600" />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total Calls</span>
              <span className="font-semibold text-gray-900">{dashboardMetrics.totalCallsWeek}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Conversion</span>
              <span className="font-semibold text-green-600">68.2%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Quality Score</span>
              <span className="font-semibold text-blue-600">4.7/5.0</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
        >
          <h3 className="text-base font-semibold text-gray-900 mb-3">This Month</h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total Calls</span>
              <span className="font-semibold text-gray-900">{dashboardMetrics.totalCallsMonth}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Revenue</span>
              <span className="font-semibold text-green-600">{formatCurrency(5605000)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Growth</span>
              <span className="font-semibold text-green-600">+24.5%</span>
            </div>
          </div>
        </motion.div>

        <CallStatusChart data={dashboardMetrics.callsByStatus} />
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <LiveCallFeed activeCalls={dashboardMetrics.activeCalls} />
        
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
        >
          <h3 className="text-base font-semibold text-gray-900 mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2">
            <button className="p-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-200 text-left shadow-sm">
              <PhoneIcon className="h-5 w-5 mb-1" />
              <div className="text-sm font-medium">Start Campaign</div>
            </button>
            <button className="p-3 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-all duration-200 text-left border border-gray-200">
              <CheckCircleIcon className="h-5 w-5 mb-1" />
              <div className="text-sm font-medium">Review Calls</div>
            </button>
            <button className="p-3 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-all duration-200 text-left border border-gray-200">
              <CurrencyDollarIcon className="h-5 w-5 mb-1" />
              <div className="text-sm font-medium">View Reports</div>
            </button>
            <button className="p-3 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-all duration-200 text-left border border-gray-200">
              <ArrowTrendingUpIcon className="h-5 w-5 mb-1" />
              <div className="text-sm font-medium">Analytics</div>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Call Modal */}
      <CallModal 
        isOpen={isCallModalOpen}
        onClose={() => setIsCallModalOpen(false)}
        onCallInitiated={handleCallInitiated}
      />
    </div>
  );
}