import React from 'react';
import { motion } from 'framer-motion';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    direction: 'up' | 'down';
    percentage: number;
  };
  icon: React.ReactNode;
  delay?: number;
}

export default function MetricCard({ title, value, subtitle, trend, icon, delay = 0 }: MetricCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-300"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center mb-3">
            <div className="p-1.5 bg-red-50 rounded-md text-red-600 border border-red-100 flex-shrink-0">
              {icon}
            </div>
            <h3 className="ml-2 text-sm font-medium text-gray-600 truncate">{title}</h3>
          </div>
          
          <div className="mb-2">
            <p className="text-2xl font-bold text-gray-900 leading-none">{value}</p>
            {subtitle && (
              <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
            )}
          </div>
          
          {trend && (
            <div className="flex items-center">
              <span className={`text-xs font-medium ${
                trend.direction === 'up' ? 'text-green-600' : 'text-red-600'
              }`}>
                {trend.direction === 'up' ? '↗' : '↘'} {trend.percentage}%
              </span>
              <span className="text-xs text-gray-400 ml-1">vs last period</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}