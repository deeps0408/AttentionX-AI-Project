import React, { useState } from 'react';
import { Video, Sparkles, Send, Loader2, Play, Download, AlertCircle, Key } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';

// Extend window interface for AI Studio helpers
declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export default function AIVideoCreator() {
  const [prompt, setPrompt] = useState('');
  const [generationState, setGenerationState] = useState<'idle' | 'generating' | 'completed' | 'error'>('idle');
  const [progressMessage, setProgressMessage] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('9:16');
  const [needsApiKey, setNeedsApiKey] = useState(false);

  const checkApiKey = async () => {
    try {
      const selected = await window.aistudio.hasSelectedApiKey();
      if (!selected) {
        setNeedsApiKey(true);
        return false;
      }
      return true;
    } catch (err) {
      console.error('API Key check failed', err);
      return false;
    }
  };

  const selectApiKey = async () => {
    await window.aistudio.openSelectKey();
    setNeedsApiKey(false);
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || generationState === 'generating') return;

    const hasKey = await checkApiKey();
    if (!hasKey) {
      await selectApiKey();
    }

    setGenerationState('generating');
    setError(null);
    setVideoUrl(null);
    
    const messages = [
      "Visualizing your concept...",
      "Synthesizing high-quality frames...",
      "Interpolating motion vectors...",
      "Adding cinematic textures...",
      "Finalizing your AI masterpiece..."
    ];
    
    let msgIndex = 0;
    const interval = setInterval(() => {
      setProgressMessage(messages[msgIndex]);
      msgIndex = (msgIndex + 1) % messages.length;
    }, 5000);

    try {
      // Create fresh instance right before call as per requirements
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || process.env.GEMINI_API_KEY || "" });
      
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: aspectRatio
        }
      });

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) throw new Error("Video generation failed to return a link.");

      const response = await fetch(downloadLink, {
        method: 'GET',
        headers: {
          'x-goog-api-key': process.env.API_KEY || process.env.GEMINI_API_KEY || "",
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          setNeedsApiKey(true);
          throw new Error("API Key session expired. Please select your key again.");
        }
        throw new Error("Failed to download generated video.");
      }

      const blob = await response.blob();
      setVideoUrl(URL.createObjectURL(blob));
      setGenerationState('completed');
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred.");
      setGenerationState('error');
    } finally {
      clearInterval(interval);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-start">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4">
            <Sparkles className="w-3 h-3" /> Experimental: Veo 3
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">AI Video Creator</h2>
          <p className="text-slate-500 mt-2">Generate cinematic b-roll or fully AI-synthesized videos from a simple text prompt using Google's most advanced video model.</p>
        </div>
        
        {needsApiKey && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 bg-orange-50 p-4 rounded-2xl border border-orange-200">
            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-orange-900 leading-none">Billing Account Required</p>
              <button onClick={selectApiKey} className="text-[10px] text-orange-600 font-bold underline mt-1">Select API Key</button>
            </div>
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Describe your vision</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A cinematic drone shot of a futuristic city floating above the clouds at sunset, 4k, hyper-realistic..."
                className="w-full h-32 p-5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:border-indigo-500 transition-all resize-none"
              />
            </div>

            <div className="flex gap-4">
              <div className="flex-1 space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Aspect Ratio</label>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  <button 
                    onClick={() => setAspectRatio('9:16')}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${aspectRatio === '9:16' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                  >
                    Portrait (9:16)
                  </button>
                  <button 
                    onClick={() => setAspectRatio('16:9')}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${aspectRatio === '16:9' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                  >
                    Landscape (16:9)
                  </button>
                </div>
              </div>
              <div className="flex items-end">
                <button 
                  onClick={handleGenerate}
                  disabled={!prompt.trim() || generationState === 'generating'}
                  className="h-12 px-8 bg-indigo-600 text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50"
                >
                  {generationState === 'generating' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Video className="w-5 h-5" />}
                  {generationState === 'generating' ? 'Generating...' : 'Start Generation'}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white border border-slate-200 rounded-2xl">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-2">Pro Tip</h4>
              <p className="text-[11px] text-slate-600">Use descriptive words like "cinematic", "macro shot", or "lo-fi" to match your brand vibe.</p>
            </div>
            <div className="p-4 bg-white border border-slate-200 rounded-2xl text-center flex flex-col items-center justify-center gap-2">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded">Fast Mode</span>
              <p className="text-[11px] text-slate-600">Generated in under 2 mins</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 rounded-3xl relative overflow-hidden flex flex-col items-center justify-center min-h-[400px]">
          <AnimatePresence mode="wait">
            {generationState === 'idle' && (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center p-8 space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-600 mx-auto mb-4">
                  <Play className="w-6 h-6" />
                </div>
                <p className="text-sm text-slate-400 font-medium">Your generated video will appear here.</p>
              </motion.div>
            )}

            {generationState === 'generating' && (
              <motion.div key="generating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center p-8 space-y-6">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin mx-auto" />
                  <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-indigo-400 animate-pulse" />
                </div>
                <div className="space-y-2">
                  <p className="text-white font-bold">{progressMessage}</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest">Veo 3 Content Engine</p>
                </div>
              </motion.div>
            )}

            {generationState === 'completed' && videoUrl && (
              <motion.div key="completed" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="w-full h-full flex flex-col p-4">
                <video src={videoUrl} controls autoPlay loop className="w-full h-full object-cover rounded-2xl" />
                <div className="absolute bottom-6 right-6 flex gap-2">
                  <a href={videoUrl} download="ai-video.mp4" className="w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center shadow-lg hover:bg-slate-50">
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              </motion.div>
            )}

            {generationState === 'error' && (
              <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center p-8 space-y-4">
                <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mx-auto mb-4">
                  <AlertCircle className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <p className="text-white font-bold">Generation Failed</p>
                  <p className="text-xs text-slate-500 max-w-[250px]">{error}</p>
                </div>
                <button 
                  onClick={handleGenerate}
                  className="px-6 py-2 bg-slate-800 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-slate-700"
                >
                  Try Again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
