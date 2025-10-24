import React from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/useStore';
import { 
  PhoneIcon,
  PlayIcon,
  StopIcon,
  SpeakerWaveIcon,
  HandRaisedIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { formatDistanceToNow } from 'date-fns';

export default function LiveCalls() {
  const { calls, updateCallStatus } = useStore();
  const activeCalls = calls.filter(call => call.status === 'in-progress');
  const recentCalls = calls.filter(call => call.status !== 'in-progress').slice(0, 10);

  const handleTakeOver = (callId: string) => {
    updateCallStatus(callId, 'handover', 'Human agent took over the call');
  };

  const handleMarkClosed = (callId: string) => {
    updateCallStatus(callId, 'closed', 'Call completed successfully');
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-400 bg-green-400/20';
      case 'negative': return 'text-red-400 bg-red-400/20';
      default: return 'text-yellow-400 bg-yellow-400/20';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'closed': return 'text-green-400 bg-green-400/20';
      case 'follow-up': return 'text-yellow-400 bg-yellow-400/20';
      case 'handover': return 'text-red-400 bg-red-400/20';
      case 'in-progress': return 'text-blue-400 bg-blue-400/20';
      default: return 'text-slate-400 bg-slate-400/20';
    }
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
          <h1 className="text-3xl font-bold text-white">Live Call Monitoring</h1>
          <p className="text-slate-400 mt-1">Monitor and control active calls in real-time</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 px-4 py-2 bg-green-500/20 text-green-400 rounded-lg">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="font-medium">{activeCalls.length} Active Calls</span>
          </div>
        </div>
      </motion.div>

      {/* Active Calls Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6"
      >
        <h2 className="text-xl font-semibold text-white mb-6">Active Calls</h2>
        
        {activeCalls.length > 0 ? (
          <div className="space-y-4">
            {activeCalls.map((call, index) => (
              <motion.div
                key={call.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.1 }}
                className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-green-500/20 rounded-full">
                      <PhoneIcon className="h-6 w-6 text-green-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-white">{call.customerName}</h3>
                      <p className="text-slate-400">{call.campaign}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getSentimentColor(call.sentimentAnalysis)}`}>
                          {call.sentimentAnalysis}
                        </span>
                        <span className="text-slate-500 text-sm">•</span>
                        <span className="text-slate-400 text-sm">
                          AI Confidence: {call.aiConfidence || 85}%
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center space-x-1 text-slate-400">
                      <ClockIcon className="h-4 w-4" />
                      <span className="text-sm">
                        {formatDistanceToNow(call.scheduledAt, { addSuffix: true })}
                      </span>
                    </div>
                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  </div>
                </div>

                {/* Live Transcript */}
                <div className="mb-4 p-4 bg-slate-900/50 rounded-lg">
                  <h4 className="text-sm font-medium text-slate-300 mb-2">Live Transcript</h4>
                  <div className="text-sm text-slate-400 leading-relaxed">
                    <p className="mb-2">
                      <span className="text-blue-400 font-medium">AI:</span> Good morning, {call.customerName}. I hope you're doing well today. I'm calling from our team regarding your recent inquiry about our automation platform...
                    </p>
                    <p className="mb-2">
                      <span className="text-green-400 font-medium">Customer:</span> Yes, I've been evaluating different solutions. Can you tell me more about the pricing structure?
                    </p>
                    <p className="text-blue-400 font-medium typing-indicator">
                      <span className="text-blue-400 font-medium">AI:</span> <span className="animate-pulse">Typing...</span>
                    </p>
                  </div>
                </div>

                {/* Control Panel */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                  <div className="flex items-center space-x-3">
                    <button className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200">
                      <SpeakerWaveIcon className="h-4 w-4" />
                    </button>
                    <button className="p-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-colors duration-200">
                      <PlayIcon className="h-4 w-4" />
                    </button>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleMarkClosed(call.id)}
                      className="px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center space-x-1"
                    >
                      <CheckCircleIcon className="h-4 w-4" />
                      <span>Mark Closed</span>
                    </button>
                    <button
                      onClick={() => handleTakeOver(call.id)}
                      className="px-3 py-1.5 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 transition-colors duration-200 flex items-center space-x-1"
                    >
                      <HandRaisedIcon className="h-4 w-4" />
                      <span>Take Over</span>
                    </button>
                    <button className="p-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200">
                      <StopIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <PhoneIcon className="h-16 w-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-400 mb-2">No Active Calls</h3>
            <p className="text-slate-500">All calls are currently completed or scheduled for later</p>
          </div>
        )}
      </motion.div>

      {/* Recent Calls Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6"
      >
        <h2 className="text-xl font-semibold text-white mb-6">Recent Calls</h2>
        
        <div className="space-y-3">
          {recentCalls.map((call, index) => (
            <motion.div
              key={call.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg hover:bg-slate-800/50 transition-colors duration-200"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-slate-700 rounded-lg">
                  <PhoneIcon className="h-4 w-4 text-slate-400" />
                </div>
                <div>
                  <p className="font-medium text-white">{call.customerName}</p>
                  <p className="text-sm text-slate-400">{call.campaign}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(call.status)}`}>
                    {call.status.replace('-', ' ')}
                  </span>
                  <p className="text-sm text-slate-400 mt-1">
                    {call.completedAt ? formatDistanceToNow(call.completedAt, { addSuffix: true }) : 'Scheduled'}
                  </p>
                </div>
                
                {call.status === 'handover' && (
                  <ExclamationTriangleIcon className="h-5 w-5 text-orange-400" />
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}