import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { motion } from 'framer-motion';

interface CallStatusChartProps {
  data: {
    closed: number;
    followUp: number;
    handover: number;
    inProgress: number;
  };
}

const COLORS = {
  closed: '#059669',
  followUp: '#d97706', 
  handover: '#dc2626',
  inProgress: '#2563eb'
};

const STATUS_LABELS = {
  closed: 'Closed',
  followUp: 'Follow-up Required',
  handover: 'Human Handover',
  inProgress: 'In Progress'
};

export default function CallStatusChart({ data }: CallStatusChartProps) {
  const chartData = Object.entries(data).map(([key, value]) => ({
    name: STATUS_LABELS[key as keyof typeof STATUS_LABELS],
    value,
    color: COLORS[key as keyof typeof COLORS]
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white border border-gray-200 rounded-lg p-3 shadow-lg">
          <p className="text-gray-900 font-medium">{data.name}</p>
          <p className="text-gray-600">
            <span style={{ color: data.payload.color }}>●</span> {data.value} calls
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
    >
      <h3 className="text-base font-semibold text-gray-900 mb-3">Calls by Status</h3>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              outerRadius={80}
              innerRadius={40}
              paddingAngle={2}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      
      {/* Custom Legend */}
      <div className="grid grid-cols-2 gap-1 mt-3">
        {chartData.map((entry) => (
          <div key={entry.name} className="flex items-center space-x-2">
            <div
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-xs text-gray-600 truncate">{entry.name}</span>
            <span className="text-xs font-medium text-gray-900 ml-auto">{entry.value}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}