# AttentionX++ 🚀

screen recording of my project = https://drive.google.com/file/d/1A4Bb-W_cVoOKkvRaVTA2-4Elt5DLA9rB/view?usp=sharing


An AI-powered automated content repurposing engine. This production-ready tool transforms long-form videos into viral short-form clips with smart vertical reframing, AI-generated captions, and engagement scores.

## 🧠 Core Features

- **AI Viral Detection**: Automatically identifies the most engaging segments using Gemini 1.5.
- **Smart Reframing**: Converts landscape video to 9:16 vertical using intelligent cropping.
- **Content Intelligence**: Generates viral hooks, full social media captions, and trending hashtags.
- **Engagement Scoring**: Ranks clips based on emotional beats and speech intensity.
- **Modern Console UI**: A high-end specialist tool interface for rapid content production.

## ⚙️ Tech Stack

- **Frontend**: React 19, Tailwind CSS 4, Motion, Lucide Icons.
- **Backend**: Node.js, Express, Multer.
- **Intelligence**: Google Gemini-3-Flash.
- **Processing**: Fluent-FFmpeg, FFmpeg.

## 🚀 Setup & Installation

1. **Environment Variables**:
   Define `GEMINI_API_KEY` in your `.env` file.
   C
2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Run Development Server**:
   ```bash
   npm run dev
   ```

4. **Production Build**:
   ```bash
   npm run build
   npm start
   ```

## 📁 Project Structure

```
/
├── server.ts           # Express Backend & Video Processing
├── src/
│   ├── App.tsx         # React Dashboard UI
│   ├── types.ts        # Shared Type Definitions
│   ├── services/
│   │   └── geminiService.ts # AI Integration
│   └── index.css       # Hardware-inspired Theme
├── uploads/            # Temporary storage for source videos
└── clips/              # Generated viral shorts
```

## ⚠️ Note on Architecture
This project has been implemented using **TypeScript/Node.js** to ensure optimal performance and production-readiness in modern cloud environments, replacing the initial Python/Streamlit prototype with a more robust full-stack architecture.
