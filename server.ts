import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import multer from 'multer';
import axios from 'axios';
import youtubedl from 'youtube-dl-exec';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';
import ffprobePath from 'ffprobe-static';

// Set ffmpeg paths
if (ffmpegPath) ffmpeg.setFfmpegPath(ffmpegPath);
if (ffprobePath) ffmpeg.setFfprobePath(ffprobePath);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const CLIPS_DIR = path.join(__dirname, 'clips');

if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR);
if (!fs.existsSync(CLIPS_DIR)) fs.mkdirSync(CLIPS_DIR);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post('/api/upload', upload.single('video'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    res.json({ 
      filename: req.file.filename,
      path: req.file.path,
      originalName: req.file.originalname
    });
  });

  app.post('/api/download-link', async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });

    const filename = `${Date.now()}-downloaded.mp4`;
    const outputPath = path.join(UPLOADS_DIR, filename);

    try {
      const isYouTube = url.includes('youtube.com') || url.includes('youtu.be');
      
      if (isYouTube) {
        // Handle YouTube with yt-dlp (via youtube-dl-exec)
        // Final aggressive bypass attempt: force IPv4 and use Safari impersonation
        await (youtubedl as any)(url, {
          output: outputPath,
          format: 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/mp4/best',
          noCheckCertificates: true,
          noWarnings: true,
          noCacheDir: true,
          forceIpv4: true,
          referer: 'https://www.youtube.com/',
          extractorArgs: 'youtube:player-client=ios',
          impersonate: 'safari',
          addHeader: [
            'User-Agent:Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'
          ]
        });
        
        res.json({ filename, originalName: 'YouTube Video' });
      } else {
        // Handle Direct Link (MP4, etc)
        const response = await axios({
          method: 'GET',
          url: url,
          responseType: 'stream'
        });

        const writer = fs.createWriteStream(outputPath);
        response.data.pipe(writer);

        writer.on('finish', () => {
          res.json({ filename, originalName: 'Remote Video' });
        });
        writer.on('error', (err) => {
          console.error('Download Error:', err);
          res.status(500).json({ error: 'Failed to download video from link' });
        });
      }
    } catch (error) {
      console.error('General Error:', error);
      res.status(500).json({ error: 'An unexpected error occurred while fetching the link' });
    }
  });

  app.post('/api/process-clip', async (req, res) => {
    const { filename, startTime, duration, outputFilename } = req.body;
    const inputPath = path.join(UPLOADS_DIR, filename);
    const outputPath = path.join(CLIPS_DIR, outputFilename);

    ffmpeg(inputPath)
      .setStartTime(startTime)
      .setDuration(duration)
      .videoFilters([
        // Smart Vertical Crop: Scale to height 1080, then crop centered 607x1080 (9:16)
        'scale=-1:1080,crop=607:1080:(iw-607)/2:0'
      ])
      .on('end', () => {
        res.json({ success: true, clipUrl: `/clips/${outputFilename}` });
      })
      .on('error', (err) => {
        console.error('Error processing video:', err);
        res.status(500).json({ error: 'Processing failed' });
      })
      .save(outputPath);
  });

  // Serve static files for clips
  app.use('/clips', express.static(CLIPS_DIR));
  app.use('/api/uploads', express.static(UPLOADS_DIR));

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
