import React from 'react';
import { Zap, Clock, Bell, Settings2, Sliders } from 'lucide-react';
import { motion } from 'motion/react';

export default function Automation() {
  const automations = [
    { title: 'Auto-Post to TikTok', desc: 'Automatically post generated clips to your TikTok account.', active: true },
    { title: 'Auto-Captioning', desc: 'AI-generated captions for every video clip.', active: true },
    { title: 'Smart Scheduling', desc: 'Schedule clips at peak engagement times.', active: false },
    { title: 'Multi-Platform Sync', desc: 'Sync descriptions across IG and YouTube.', active: false },
  ];

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Automation Workflows</h2>
        <p className="text-slate-500">Set it and forget it. Let AI handle your distribution.</p>
      </div>

      <div className="space-y-4">
        {automations.map((item, i) => (
          <motion.div 
            key={item.title}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between"
          >
            <div className="flex gap-4">
              <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-500">{item.desc}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-6 rounded-full relative transition-colors cursor-pointer ${item.active ? 'bg-indigo-600' : 'bg-slate-200'}`}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${item.active ? 'left-7' : 'left-1'}`}></div>
              </div>
              <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400">
                <Settings2 className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-indigo-900 rounded-3xl p-8 text-white relative overflow-hidden">
        <div className="relative z-10 w-2/3">
          <h3 className="text-xl font-bold mb-2">Custom AI Triggers</h3>
          <p className="text-indigo-200 text-sm mb-6">Create complex workflows like "If viral score {'>'} 90, send to Slack and Post to Reels".</p>
          <button className="bg-white text-indigo-900 px-6 py-2 rounded-xl font-bold text-sm hover:bg-indigo-50 transition-colors">Build Custom Workflow</button>
        </div>
        <Sliders className="absolute right-[-20px] bottom-[-20px] w-48 h-48 opacity-10 rotate-12" />
      </div>
    </div>
  );
}
