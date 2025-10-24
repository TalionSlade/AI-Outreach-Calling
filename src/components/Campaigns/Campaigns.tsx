import React from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/useStore';
import { 
  PlusIcon,
  PlayIcon,
  PauseIcon,
  ChartBarIcon,
  CogIcon
} from '@heroicons/react/24/outline';

export default function Campaigns() {
  const { campaigns } = useStore();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-400 bg-green-400/20';
      case 'paused': return 'text-yellow-400 bg-yellow-400/20';
      case 'completed': return 'text-blue-400 bg-blue-400/20';
      case 'draft': return 'text-slate-400 bg-slate-400/20';
      default: return 'text-slate-400 bg-slate-400/20';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-400 bg-red-400/20';
      case 'medium': return 'text-yellow-400 bg-yellow-400/20';
      case 'low': return 'text-green-400 bg-green-400/20';
      default: return 'text-slate-400 bg-slate-400/20';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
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
          <h1 className="text-3xl font-bold text-white">Campaign Management</h1>
          <p className="text-slate-400 mt-1">Create and manage your call campaigns</p>
        </div>
        <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 flex items-center space-x-2">
          <PlusIcon className="h-4 w-4" />
          <span>Create Campaign</span>
        </button>
      </motion.div>

      {/* Campaign Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Active Campaigns</p>
              <p className="text-2xl font-bold text-green-400">
                {campaigns.filter(c => c.status === 'active').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
              <PlayIcon className="h-6 w-6 text-green-400" />
            </div>
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Calls</p>
              <p className="text-2xl font-bold text-white">
                {campaigns.reduce((sum, c) => sum + c.metrics.totalCalls, 0)}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <span className="text-blue-400 text-xl">📞</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Avg Success Rate</p>
              <p className="text-2xl font-bold text-yellow-400">
                {Math.round(campaigns.reduce((sum, c) => sum + c.metrics.successRate, 0) / campaigns.length)}%
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <ChartBarIcon className="h-6 w-6 text-yellow-400" />
            </div>
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-purple-400">
                {formatCurrency(campaigns.reduce((sum, c) => sum + c.metrics.revenue, 0))}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <span className="text-purple-400 text-xl">💰</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {campaigns.map((campaign, index) => (
          <motion.div
            key={campaign.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
            className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-all duration-300"
          >
            {/* Campaign Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-white">{campaign.name}</h3>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                    {campaign.status}
                  </span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(campaign.priority)}`}>
                    {campaign.priority} priority
                  </span>
                </div>
                <p className="text-slate-400 text-sm">{campaign.description}</p>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-slate-800/30 rounded-lg p-3">
                <p className="text-slate-400 text-sm">Calls Made</p>
                <p className="text-xl font-bold text-white">{campaign.metrics.totalCalls}</p>
              </div>
              <div className="bg-slate-800/30 rounded-lg p-3">
                <p className="text-slate-400 text-sm">Success Rate</p>
                <p className="text-xl font-bold text-green-400">{campaign.metrics.successRate}%</p>
              </div>
              <div className="bg-slate-800/30 rounded-lg p-3">
                <p className="text-slate-400 text-sm">Avg Duration</p>
                <p className="text-xl font-bold text-blue-400">
                  {Math.floor(campaign.metrics.avgDuration / 60)}m {campaign.metrics.avgDuration % 60}s
                </p>
              </div>
              <div className="bg-slate-800/30 rounded-lg p-3">
                <p className="text-slate-400 text-sm">Revenue</p>
                <p className="text-xl font-bold text-purple-400">
                  {formatCurrency(campaign.metrics.revenue)}
                </p>
              </div>
            </div>

            {/* Target Audience */}
            <div className="mb-4">
              <p className="text-slate-400 text-sm mb-2">Target Audience</p>
              <div className="flex flex-wrap gap-2">
                {campaign.targetAudience.segments.map(segment => (
                  <span 
                    key={segment}
                    className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-blue-400/20 text-blue-400"
                  >
                    {segment}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
              <div className="flex items-center space-x-2">
                {campaign.status === 'active' ? (
                  <button className="p-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors duration-200">
                    <PauseIcon className="h-4 w-4" />
                  </button>
                ) : (
                  <button className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200">
                    <PlayIcon className="h-4 w-4" />
                  </button>
                )}
                <button className="p-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-colors duration-200">
                  <CogIcon className="h-4 w-4" />
                </button>
              </div>
              
              <button className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center space-x-1">
                <ChartBarIcon className="h-4 w-4" />
                <span>View Details</span>
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}