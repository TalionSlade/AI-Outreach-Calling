import React from 'react';
import { motion } from 'framer-motion';
import { Call } from '../../types';
import { PhoneIcon, ClockIcon } from '@heroicons/react/24/outline';
import { formatDistanceToNow } from 'date-fns';

interface LiveCallFeedProps {
  activeCalls: Call[];
}

export default function LiveCallFeed({ activeCalls }: LiveCallFeedProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
      className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">Live Calls</h3>
        <div className="flex items-center space-x-2 px-2 py-1 bg-red-50 text-red-700 rounded-full border border-red-200">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-medium">{activeCalls.length} Active</span>
        </div>
      </div>

      <div className="space-y-3">
        {activeCalls.length > 0 ? (
          activeCalls.map((call) => (
            <motion.div
              key={call.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-all duration-200"
            >
              <div className="flex items-center space-x-3">
                <div className="p-1.5 bg-red-50 rounded-md border border-red-200">
                  <PhoneIcon className="h-4 w-4 text-red-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm">{call.customerName}</p>
                  <p className="text-xs text-gray-600">{call.campaign}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1 text-gray-500">
                  <ClockIcon className="h-3 w-3" />
                  <span className="text-xs">
                    {formatDistanceToNow(call.scheduledAt, { addSuffix: true })}
                  </span>
                </div>
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-6">
            <PhoneIcon className="h-10 w-10 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">No active calls at the moment</p>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="mt-4 pt-3 border-t border-gray-200">
        <div className="flex space-x-2">
          <button className="flex-1 px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors duration-200">
            Monitor All
          </button>
          <button className="flex-1 px-3 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors duration-200">
            Call Queue
          </button>
        </div>
      </div>
    </motion.div>
  );
}