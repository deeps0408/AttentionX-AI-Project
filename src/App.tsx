import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  Video, 
  Zap, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Scissors, 
  Share2, 
  BarChart3, 
  Download,
  Copy,
  ChevronRight,
  Loader2,
  Sparkles,
  Search,
  Hash,
  MessageSquare,
  Mic,
  Link as LinkIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeVideo } from './services/geminiService';
import { ViralMoment, ProcessingState, VideoMetadata } from './types';
import axios from 'axios';
import Analytics from './components/Analytics';
import Automation from './components/Automation';
import Integrations from './components/Integrations';
import AIChat from './components/AIChat';
import AIVideoCreator from './components/AIVideoCreator';
import VoiceTranscription from './components/VoiceTranscription';

export default function App() {
  const [activeTab, setActiveTab] = useState<'projects' | 'analytics' | 'automation' | 'integrations' | 'chat' | 'veo'>('projects');
  const [state, setState] = useState<ProcessingState>({ status: 'idle', progress: 0 });
  const [metadata, setMetadata] = useState<VideoMetadata | null>(null);
  const [moments, setMoments] = useState<ViralMoment[]>([]);
  const [selectedMoment, setSelectedMoment] = useState<ViralMoment | null>(null);
  const [isProcessingClip, setIsProcessingClip] = useState(false);
  const [clipUrl, setClipUrl] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [ingestMode, setIngestMode] = useState<'file' | 'link'>('file');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startAnalysis = async (filename: string, originalName: string, blob: Blob) => {
    setState({ status: 'analyzing', progress: 40, message: 'Encoding video for AI (this may take a moment)...' });
    
    // Convert to base64 for Gemini
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      try {
        setState({ status: 'analyzing', progress: 55, message: 'AI is watching and identifying viral moments...' });
        const analyzedMoments = await analyzeVideo(base64, blob.type);
        setMoments(analyzedMoments);
        setState({ status: 'completed', progress: 100, message: 'Analysis complete!' });
        if (analyzedMoments.length > 0) {
          generateClip(analyzedMoments[0]);
        }
      } catch (err: any) {
        setState({ status: 'error', progress: 0, error: err.message });
      }
    };
  };

  const handleLinkIngest = async () => {
    if (!videoUrl) return;
    setState({ status: 'uploading', progress: 10, message: 'Requesting video from remote source...' });

    try {
      const response = await fetch('/api/download-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: videoUrl }),
      });

      if (!response.ok) throw new Error('Failed to fetch video from link');
      
      const data: VideoMetadata = await response.json();
      setMetadata(data);

      setState({ status: 'analyzing', progress: 30, message: 'Downloading temporary copy for AI analysis...' });
      const videoRes = await fetch(`/api/uploads/${data.filename}`);
      const blob = await videoRes.blob();
      
      await startAnalysis(data.filename, data.originalName, blob);
    } catch (err: any) {
      if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
        setState({ 
          status: 'error', 
          progress: 0, 
          error: "YouTube's bot detection block is active for this video. Please download the video and use 'File Upload' instead, or try a direct MP4 link." 
        });
      } else {
        setState({ status: 'error', progress: 0, error: err.message });
      }
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setState({ status: 'uploading', progress: 0, message: 'Initiating transfer connection...' });

    const formData = new FormData();
    formData.append('video', file);

    const startTime = Date.now();

    const formatSize = (bytes: number) => {
      if (bytes === 0) return '0 B';
      const k = 1024;
      const sizes = ['B', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    try {
      const uploadRes = await axios.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const loaded = progressEvent.loaded || 0;
          const total = progressEvent.total || file.size;
          const percentCompleted = Math.round((loaded * 100) / total);
          
          const currentTime = Date.now();
          const duration = (currentTime - startTime) / 1000;
          const speedBytes = loaded / duration;
          const speed = formatSize(speedBytes) + '/s';
          
          const remainingBytes = total - loaded;
          const etaSeconds = Math.round(remainingBytes / speedBytes);
          const eta = etaSeconds > 3600 ? 'Calculating...' : `${etaSeconds}s`;

          setState(prev => ({ 
            ...prev, 
            progress: percentCompleted * 0.4, 
            message: `Transferring data chunks...`,
            uploadMetrics: {
              speed,
              eta,
              uploaded: formatSize(loaded),
              total: formatSize(total)
            }
          }));
        }
      });
      
      const data: VideoMetadata = uploadRes.data;
      setMetadata(data);
      
      await startAnalysis(data.filename, data.originalName, file);
    } catch (err: any) {
      setState({ status: 'error', progress: 0, error: err.message });
    }
  };

  const generateClip = async (moment: ViralMoment) => {
    if (!metadata) return;
    
    setIsProcessingClip(true);
    setClipUrl(null);
    setSelectedMoment(moment);

    try {
      const response = await fetch('/api/process-clip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: metadata.filename,
          startTime: moment.startTime,
          duration: moment.duration,
          outputFilename: `clip-${moment.id}-${Date.now()}.mp4`
        }),
      });

      if (!response.ok) throw new Error('Clip generation failed');
      
      const data = await response.json();
      setClipUrl(data.clipUrl);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessingClip(false);
    }
  };

  return (
    <div className="min-h-screen flex font-sans selection:bg-indigo-100">
      {/* Sidebar: Navigation */}
      <nav className="w-60 bg-[#1E293B] text-white flex flex-col p-6 border-r border-[#E2E8F0]">
        <div className="text-xl font-extrabold tracking-tight mb-8 flex items-center gap-2">
          Attention<span className="text-indigo-400">X++</span>
        </div>
        
        <div className="space-y-1">
          <div 
            onClick={() => setActiveTab('projects')}
            className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium cursor-pointer transition-colors ${activeTab === 'projects' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <Video className="w-4 h-4" /> Projects
          </div>
          <div 
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium cursor-pointer transition-colors ${activeTab === 'analytics' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <BarChart3 className="w-4 h-4" /> Analytics
          </div>
          <div 
            onClick={() => setActiveTab('automation')}
            className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium cursor-pointer transition-colors ${activeTab === 'automation' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <Zap className="w-4 h-4" /> Automation
          </div>
          <div 
            onClick={() => setActiveTab('integrations')}
            className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium cursor-pointer transition-colors ${activeTab === 'integrations' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <Share2 className="w-4 h-4" /> Integrations
          </div>
          
          <div className="pt-4 pb-2 px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">AI Tools</div>
          
          <div 
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium cursor-pointer transition-colors ${activeTab === 'chat' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <MessageSquare className="w-4 h-4" /> AI Strategist
          </div>
          <div 
            onClick={() => setActiveTab('veo')}
            className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium cursor-pointer transition-colors ${activeTab === 'veo' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <Sparkles className="w-4 h-4" /> Video Creator
          </div>
        </div>

        <div className="mt-auto space-y-1">
          <div className="flex items-center gap-3 px-3 py-2 hover:bg-white/5 rounded-md text-sm font-medium text-slate-400 hover:text-white transition-colors cursor-pointer">
            Settings
          </div>
          <div className="flex items-center gap-3 px-3 py-2 hover:bg-white/5 rounded-md text-sm font-medium text-slate-400 hover:text-white transition-colors cursor-pointer">
            Support
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen bg-slate-50/50">
        <header className="h-16 bg-white border-b border-[#E2E8F0] px-8 flex items-center justify-between sticky top-0 z-50">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-bold text-[#0F172A]">
              {activeTab === 'projects' ? (metadata?.originalName || 'AttentionX++ Dashboard') : 
               activeTab === 'chat' ? 'AI Content Strategist' :
               activeTab === 'veo' ? 'AI Video Studio' :
               activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h2>
            {activeTab === 'projects' && moments.length > 0 && (
              <div className="status-badge">
                <div className="status-dot"></div> {moments.length} Clips Ready
              </div>
            )}
          </div>
          
          <button className="border border-[#E2E8F0] text-[#0F172A] px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-all active:scale-95">
            Export Project
          </button>
        </header>

        {activeTab === 'projects' ? (
          <div className="flex-1 grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6 p-6 overflow-hidden">
            {/* Editor/Player Area */}
            <div className="flex flex-col gap-6 overflow-hidden">
              <div className="flex-1 professional-card p-5 flex flex-col gap-4 overflow-hidden">
                <div className="flex-1 bg-black rounded-lg relative flex justify-center overflow-hidden">
                  {!selectedMoment ? (
                    <div className="flex flex-col items-center justify-center text-slate-500 gap-6 w-full max-w-md">
                      {state.status === 'idle' ? (
                        <>
                          <div className="flex bg-slate-100 p-1 rounded-xl w-full">
                            <button 
                              onClick={() => setIngestMode('file')}
                              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${ingestMode === 'file' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                            >
                              File Upload
                            </button>
                            <button 
                              onClick={() => setIngestMode('link')}
                              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${ingestMode === 'link' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                            >
                              Paste Link
                            </button>
                          </div>

                          {ingestMode === 'file' ? (
                            <div 
                              onClick={() => fileInputRef.current?.click()}
                              className="flex flex-col items-center gap-4 cursor-pointer hover:text-indigo-600 transition-colors w-full p-8 border-2 border-dashed border-slate-200 rounded-2xl"
                            >
                              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                                <Upload className="w-8 h-8" />
                              </div>
                              <div className="text-center">
                                <p className="font-bold">Upload Source Video</p>
                                <p className="text-xs opacity-60">Drag and drop MP4 or MOV files</p>
                              </div>
                              <input ref={fileInputRef} type="file" className="hidden" accept="video/*" onChange={handleFileUpload} />
                            </div>
                          ) : (
                            <div className="w-full space-y-4">
                              <div className="relative">
                                <input 
                                  type="text"
                                  value={videoUrl}
                                  onChange={(e) => setVideoUrl(e.target.value)}
                                  placeholder="Paste YouTube, Instagram or MP4 link..."
                                  className="w-full h-12 pl-4 pr-12 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                                />
                                <div className="absolute right-3 top-3 text-slate-300">
                                  <LinkIcon className="w-5 h-5" />
                                </div>
                              </div>
                              <button 
                                onClick={handleLinkIngest}
                                className="w-full h-12 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center gap-2"
                              >
                                <Zap className="w-4 h-4" /> Fetch Video
                              </button>
                              <p className="text-[10px] text-center text-slate-400">Supports YouTube Shorts, Reels, TikTok and Direct Video Links</p>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-4">
                          <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                            {state.status === 'uploading' ? <Upload className="w-8 h-8 animate-bounce" /> : <Sparkles className="w-8 h-8 animate-pulse" />}
                          </div>
                          <div className="text-center">
                            <p className="font-bold text-[#0F172A]">{state.status === 'uploading' ? 'Uploading...' : 'Analyzing with AI...'}</p>
                            <div className="w-48 h-1 bg-slate-100 rounded-full mt-3 overflow-hidden">
                              <motion.div className="h-full bg-indigo-600" animate={{ width: `${state.progress}%` }} />
                            </div>
                            {state.message && (
                              <p className="mt-3 text-[10px] text-slate-400 font-medium animate-pulse">{state.message}</p>
                            )}

                            {state.status === 'uploading' && state.uploadMetrics && (
                              <div className="mt-6 grid grid-cols-2 gap-x-8 gap-y-2 text-left border-t border-slate-100 pt-4 w-48 mx-auto">
                                <div className="space-y-0.5">
                                  <p className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Speed</p>
                                  <p className="text-[10px] font-mono font-medium text-indigo-600">{state.uploadMetrics.speed}</p>
                                </div>
                                <div className="space-y-0.5 text-right">
                                  <p className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">ETA</p>
                                  <p className="text-[10px] font-mono font-medium text-slate-600">{state.uploadMetrics.eta}</p>
                                </div>
                                <div className="space-y-0.5 col-span-2">
                                  <p className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Transfer Volume</p>
                                  <div className="flex justify-between items-baseline">
                                    <p className="text-[10px] font-mono font-medium text-slate-600">
                                      {state.uploadMetrics.uploaded} <span className="text-[8px] opacity-40">OF</span> {state.uploadMetrics.total}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="h-full aspect-[9/16] bg-[#1e1e1e] relative flex items-center justify-center">
                      {isProcessingClip ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-10">
                          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin mb-3" />
                          <p className="font-bold text-xs text-white tracking-widest uppercase">Rendering Clip...</p>
                        </div>
                      ) : clipUrl ? (
                        <video src={clipUrl} controls autoPlay loop className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex flex-col items-center gap-3 text-white/20">
                          <Scissors className="w-10 h-10" />
                          <span className="text-[10px] font-bold uppercase tracking-widest">Moment Ready</span>
                        </div>
                      )}
                      
                      {selectedMoment && !isProcessingClip && (
                        <div className="absolute bottom-[60px] w-4/5 text-center pointer-events-none">
                          <motion.h3 
                            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                            className="text-white font-extrabold text-lg uppercase drop-shadow-[2px_2px_0px_#000] leading-tight"
                          >
                            {selectedMoment.hook.split(' ').map((word, i) => 
                              i % 3 === 0 ? <span key={i} className="bg-yellow-400 text-black px-1 mx-0.5">{word} </span> : word + ' '
                            )}
                          </motion.h3>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Gallery Horizontal scroll */}
                <div className="h-[120px] flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                  {moments.map((moment, i) => (
                    <div
                      key={moment.id}
                      onClick={() => generateClip(moment)}
                      className={`flex-none w-[180px] p-4 rounded-lg border-2 cursor-pointer transition-all flex flex-col justify-between ${
                        selectedMoment?.id === moment.id 
                          ? 'border-indigo-600 bg-indigo-50' 
                          : 'border-[#E2E8F0] hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-[11px] font-bold text-[#0F172A] line-clamp-2">{moment.title}</span>
                      <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-tight">{moment.viralScore}/100 VIRAL</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Analysis Panel Sidebar */}
            <div className="flex flex-col gap-4 overflow-y-auto pr-2 scrollbar-hide">
              {activeTab === 'projects' && <VoiceTranscription />}
              
              <div className="professional-card p-4 space-y-4">
                <h3 className="text-[12px] font-bold text-slate-400 uppercase tracking-wider">Viral Score Engine</h3>
                <div className="flex items-end gap-2">
                  <span className="text-4xl font-extrabold text-[#4F46E5] leading-none">
                    {selectedMoment?.viralScore || 0}
                  </span>
                  <span className="text-[12px] text-slate-500 mb-1 font-medium">Excellent Potential</span>
                </div>
                <div className="h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#4F46E5] transition-all duration-500"
                    style={{ width: `${selectedMoment?.viralScore || 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="professional-card p-4 space-y-3">
                <h3 className="text-[12px] font-bold text-slate-400 uppercase tracking-wider">Suggested Hook</h3>
                <div className="hook-box italic">
                  "{selectedMoment?.hook || 'Select a moment to see hook strategy'}"
                </div>
              </div>

              <div className="professional-card p-4 flex-1 space-y-4">
                <h3 className="text-[12px] font-bold text-slate-400 uppercase tracking-wider">Social Optimization</h3>
                
                <div className="space-y-1">
                  <p className="text-[12px] text-slate-500 font-medium">Caption Copy:</p>
                  <div className="p-3 bg-slate-50 rounded-lg text-[13px] leading-relaxed relative group">
                    {selectedMoment?.caption || 'Auto-generated captions will appear here.'}
                    {selectedMoment && (
                      <button className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1.5 hover:bg-white rounded transition-all">
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[12px] text-slate-500 font-medium">Keywords:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMoment?.hashtags.map(tag => (
                      <span key={tag} className="text-[11px] px-2 py-1 bg-slate-100 rounded-md text-slate-600 font-medium whitespace-nowrap">
                        #{tag}
                      </span>
                    )) || <span className="text-[11px] text-slate-400">#tags</span>}
                  </div>
                </div>
              </div>

              <button 
                onClick={() => selectedMoment && generateClip(selectedMoment)}
                disabled={!selectedMoment || isProcessingClip}
                className="bg-[#4F46E5] text-white h-12 rounded-lg font-bold hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
              >
                {isProcessingClip ? <Loader2 className="w-4 h-4 animate-spin" /> : <Scissors className="w-4 h-4" />}
                Render Clip
              </button>
            </div>
          </div>
        ) : activeTab === 'analytics' ? (
          <Analytics />
        ) : activeTab === 'automation' ? (
          <Automation />
        ) : activeTab === 'integrations' ? (
          <Integrations />
        ) : activeTab === 'chat' ? (
          <AIChat />
        ) : (
          <AIVideoCreator />
        )}
      </main>
    </div>
  );
}
