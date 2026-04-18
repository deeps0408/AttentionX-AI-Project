export interface ViralMoment {
  id: string;
  startTime: number;
  endTime: number;
  duration: number;
  reason: string;
  hook: string;
  caption: string;
  hashtags: string[];
  viralScore: number;
  title: string;
}

export interface VideoMetadata {
  filename: string;
  path: string;
  originalName: string;
}

export interface ProcessingState {
  status: 'idle' | 'uploading' | 'analyzing' | 'extracting' | 'completed' | 'error';
  progress: number;
  message?: string;
  error?: string;
  uploadMetrics?: {
    speed: string;
    eta: string;
    uploaded: string;
    total: string;
  };
}
