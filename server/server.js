import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import taskRoutes from './routes/task.routes.js';
import habitRoutes from './routes/habit.routes.js';
import aiRoutes from './routes/ai.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
// AI Studio container requires binding to port 3000 for external preview
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Connect Database (with automatic fallback to in-memory store for instant live demo)
connectDB();

// API Health Check
app.get('/api', (req, res) => {
  res.json({
    status: "LifeSync API is running ✅",
    timestamp: new Date().toISOString(),
    aiEngine: "Gemini 2.0 Flash REST API Active ⚡"
  });
});

// API Routes
app.use('/api/tasks', taskRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/ai', aiRoutes);

// Global Error Handler
app.use(errorHandler);

// Attach Vite or Static Frontend serving for Full-Stack Sandbox Preview
if (process.env.NODE_ENV !== 'production') {
  try {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
      root: path.resolve(__dirname, '..')
    });
    app.use(vite.middlewares);
  } catch (e) {
    console.log('Vite middleware not attached:', e.message);
  }
} else {
  const distPath = path.resolve(__dirname, '../dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(distPath, 'index.html'));
    }
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`⚡ LifeSync AI Server running on port ${PORT} ✅`);
});
