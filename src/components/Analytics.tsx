import React from 'react';
import { BarChart3, TrendingUp, Users, Eye, Play } from 'lucide-react';
import { motion } from 'motion/react';

export default function Analytics() {
  const stats = [
    { label: 'Total Videos', value: '12', icon: Play, color: 'text-blue-600' },
    { label: 'Clips Created', value: '48', icon: TrendingUp, color: 'text-green-600' },
    { label: 'Est. Reach', value: '14.2K', icon: Eye, color: 'text-purple-600' },
    { label: 'Engagement Rate', value: '8.4%', icon: Users, color: 'text-orange-600' },
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Performance Analytics</h2>
          <p className="text-slate-500">Track how your AI-repurposed content is performing.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 text-sm font-medium bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">Last 7 Days</button>
          <button className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">Export Report</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2 rounded-lg bg-slate-50 ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-[300px] flex items-center justify-center text-slate-400">
          <div className="text-center">
            <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="font-medium">Retention Chart Loading...</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-[300px] flex items-center justify-center text-slate-400">
          <div className="text-center">
            <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="font-medium">Engagement Trends Loading...</p>
          </div>
        </div>
      </div>
    </div>
  );
}
