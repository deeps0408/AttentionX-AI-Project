import React from 'react';
import { Share2, Plus, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function Integrations() {
  const platforms = [
    { name: 'TikTok', icon: '🎵', connected: true, username: '@attention_plus' },
    { name: 'Instagram', icon: '📸', connected: true, username: 'attention_viral' },
    { name: 'YouTube', icon: '🎥', connected: false },
    { name: 'X / Twitter', icon: '𝕏', connected: false },
    { name: 'Slack', icon: '💬', connected: false },
    { name: 'Discord', icon: '👾', connected: false },
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Platform Integrations</h2>
        <p className="text-slate-500">Connect your accounts for direct publishing and sync.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {platforms.map((p, i) => (
          <motion.div 
            key={p.name}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className={`p-6 rounded-2xl border transition-all ${p.connected ? 'border-indigo-100 bg-indigo-50/30' : 'border-slate-200 bg-white hover:border-slate-300'}`}
          >
            <div className="flex justify-between items-start mb-6">
              <div className="text-3xl">{p.icon}</div>
              {p.connected ? (
                <div className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-white px-2 py-1 rounded-full shadow-sm">
                  <CheckCircle2 className="w-3 h-3" /> Connected
                </div>
              ) : (
                <button className="text-[10px] font-bold text-slate-500 uppercase tracking-widest hover:text-indigo-600 transition-colors flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Connect
                </button>
              )}
            </div>
            
            <h3 className="font-bold text-slate-900 text-lg">{p.name}</h3>
            {p.connected ? (
              <p className="text-xs text-indigo-500 font-medium mt-1">{p.username}</p>
            ) : (
              <p className="text-xs text-slate-400 mt-1">Not connected</p>
            )}

            <button className={`w-full mt-6 py-2.5 rounded-xl text-xs font-bold transition-all ${p.connected ? 'bg-white text-slate-900 border border-slate-200 hover:bg-slate-50' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
              {p.connected ? 'Configure' : 'Connect Account'}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
