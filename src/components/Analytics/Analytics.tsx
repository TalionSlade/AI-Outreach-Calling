import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { useStore } from '../../store/useStore';
import { 
  ArrowArrowTrendingUpIcon,
  ArrowArrowTrendingDownIcon,
  ChartBarIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

const callVolumeData = [
  { month: 'Jan', calls: 1200, success: 780 },
  { month: 'Feb', calls: 1450, success: 920 },
  { month: 'Mar', calls: 1380, success: 890 },
  { month: 'Apr', calls: 1620, success: 1050 },
  { month: 'May', calls: 1850, success: 1200 },
  { month: 'Jun', calls: 1980, success: 1290 },
];

const performanceData = [
  { campaign: 'Enterprise', successRate: 68, avgDuration: 485, calls: 145 },
  { campaign: 'Financial', successRate: 72, avgDuration: 520, calls: 89 },
  { campaign: 'Healthcare', successRate: 61, avgDuration: 610, calls: 67 },
  { campaign: 'Startup', successRate: 45, avgDuration: 320, calls: 34 },
];

const sentimentData = [
  { name: 'Positive', value: 60, color: '#22c55e' },
  { name: 'Neutral', value: 25, color: '#f59e0b' },
  { name: 'Negative', value: 15, color: '#ef4444' },
];

export default function Analytics() {
  const { campaigns } = useStore();

  const totalRevenue = campaigns.reduce((sum, c) => sum + c.metrics.revenue, 0);
  const totalCalls = campaigns.reduce((sum, c) => sum + c.metrics.totalCalls, 0);
  const avgSuccessRate = Math.round(campaigns.reduce((sum, c) => sum + c.metrics.successRate, 0) / campaigns.length);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-lg p-3 shadow-xl">
          <p className="text-white font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-slate-300">
              <span style={{ color: entry.color }}>●</span> {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics & Insights</h1>
          <p className="text-slate-400 mt-1">Comprehensive performance analysis and trends</p>
        </div>
        <div className="flex items-center space-x-3">
          <select className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm">
            <option>Last 30 days</option>
            <option>Last 7 days</option>
            <option>Last 90 days</option>
            <option>This year</option>
          </select>
        </div>
      </motion.div>

      {/* Key Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(totalRevenue)}</p>
              <div className="flex items-center mt-2">
                <ArrowTrendingUpIcon className="h-4 w-4 text-green-400 mr-1" />
                <span className="text-green-400 text-sm font-medium">+18.5%</span>
                <span className="text-slate-400 text-sm ml-2">vs last month</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
              <span className="text-green-400 text-xl">💰</span>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Calls</p>
              <p className="text-2xl font-bold text-white">{totalCalls}</p>
              <div className="flex items-center mt-2">
                <ArrowTrendingUpIcon className="h-4 w-4 text-green-400 mr-1" />
                <span className="text-green-400 text-sm font-medium">+12.3%</span>
                <span className="text-slate-400 text-sm ml-2">vs last month</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <ChartBarIcon className="h-6 w-6 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Success Rate</p>
              <p className="text-2xl font-bold text-white">{avgSuccessRate}%</p>
              <div className="flex items-center mt-2">
                <ArrowTrendingUpIcon className="h-4 w-4 text-green-400 mr-1" />
                <span className="text-green-400 text-sm font-medium">+5.2%</span>
                <span className="text-slate-400 text-sm ml-2">vs last month</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <span className="text-yellow-400 text-xl">🎯</span>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Avg Call Duration</p>
              <p className="text-2xl font-bold text-white">7m 45s</p>
              <div className="flex items-center mt-2">
                <ArrowTrendingDownIcon className="h-4 w-4 text-red-400 mr-1" />
                <span className="text-red-400 text-sm font-medium">-8.1%</span>
                <span className="text-slate-400 text-sm ml-2">vs last month</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <ClockIcon className="h-6 w-6 text-purple-400" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Call Volume Trends */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Call Volume & Success Trends</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={callVolumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="calls" fill="#3b82f6" name="Total Calls" />
                <Bar dataKey="success" fill="#22c55e" name="Successful Calls" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Customer Sentiment */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Customer Sentiment Distribution</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={40}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4">
            {sentimentData.map((entry) => (
              <div key={entry.name} className="text-center">
                <div
                  className="w-4 h-4 rounded-full mx-auto mb-1"
                  style={{ backgroundColor: entry.color }}
                />
                <p className="text-sm text-slate-300">{entry.name}</p>
                <p className="text-lg font-bold text-white">{entry.value}%</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Campaign Performance */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6"
      >
        <h3 className="text-lg font-semibold text-white mb-6">Campaign Performance Comparison</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Campaign</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Total Calls</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Success Rate</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Avg Duration</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Performance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {performanceData.map((campaign, index) => (
                <motion.tr
                  key={campaign.campaign}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.1 }}
                  className="hover:bg-slate-800/30"
                >
                  <td className="py-4 px-4">
                    <span className="text-white font-medium">{campaign.campaign}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-slate-300">{campaign.calls}</span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-16 bg-slate-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full"
                          style={{ width: `${campaign.successRate}%` }}
                        />
                      </div>
                      <span className="text-white font-medium">{campaign.successRate}%</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-slate-300">
                      {Math.floor(campaign.avgDuration / 60)}m {campaign.avgDuration % 60}s
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center">
                      {campaign.successRate >= 65 ? (
                        <ArrowTrendingUpIcon className="h-5 w-5 text-green-400" />
                      ) : (
                        <ArrowTrendingDownIcon className="h-5 w-5 text-red-400" />
                      )}
                      <span className={`ml-2 text-sm font-medium ${
                        campaign.successRate >= 65 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {campaign.successRate >= 65 ? 'Excellent' : 'Needs Attention'}
                      </span>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
