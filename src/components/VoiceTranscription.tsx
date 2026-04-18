import React, { useState, useRef } from 'react';
import { Mic, Square, Loader2, Copy, CheckCircle2 } from 'lucide-react';
import { transcribeAudio } from '../services/transcriptionService';
import { motion, AnimatePresence } from 'motion/react';

export default function VoiceTranscription() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [copied, setCopied] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          setIsProcessing(true);
          try {
            const result = await transcribeAudio(base64Audio, 'audio/webm');
            setTranscript(result);
          } catch (err) {
            console.error(err);
            setTranscript('Error: Failed to transcribe.');
          } finally {
            setIsProcessing(false);
          }
        };
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Microphone access denied', err);
      alert('Microphone access denied. Please check your permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="professional-card p-4 space-y-3">
      <div className="flex justify-between items-center">
        <h3 className="text-[12px] font-bold text-slate-400 uppercase tracking-wider">Voice to Caption</h3>
        {transcript && (
          <button onClick={copyToClipboard} className="text-indigo-600 hover:text-indigo-700">
            {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      <div className="flex gap-2">
        <button 
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isProcessing}
          className={`flex-1 h-10 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
            isRecording 
              ? 'bg-red-50 text-red-600 border border-red-100' 
              : 'bg-indigo-50 text-indigo-600 border border-indigo-100 hover:bg-white hover:shadow-sm'
          }`}
        >
          {isRecording ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className="w-3.5 h-3.5" />}
          {isRecording ? 'Stop Recording' : 'Start Recording'}
        </button>
      </div>

      <AnimatePresence>
        {(isProcessing || transcript) && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="space-y-2 overflow-hidden"
          >
            {isProcessing ? (
              <div className="flex items-center justify-center py-4 gap-2 text-slate-400 italic text-[11px]">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Processing Audio...
              </div>
            ) : (
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-[12px] leading-relaxed text-slate-600 italic">
                "{transcript}"
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
