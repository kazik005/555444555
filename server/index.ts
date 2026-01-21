import apiRouter from './routes/api.js';
import authRouter from './routes/auth.js';
import newsParserRouter from './routes/news_parser.js';
import dotenv from 'dotenv';
import cron from 'node-cron';
import axios from 'axios';
dotenv.config();

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Add Cache-Control middleware
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  next();
});

app.use('/api', apiRouter);
app.use('/api/auth', authRouter);
app.use('/api/news-parse', newsParserRouter);

// Cron Job for AI News Sync every 2 hours
cron.schedule('0 */2 * * *', async () => {
  console.log('Running AI News Sync cron job...');
  try {
    const baseUrl = `http://localhost:${PORT}`;
    await axios.post(`${baseUrl}/api/news-parse/sync`, { type: 'finance' });
    console.log('Finance AI news synced via cron');
    await axios.post(`${baseUrl}/api/news-parse/sync`, { type: 'crypto' });
    console.log('Crypto AI news synced via cron');
  } catch (error) {
    console.error('Cron AI News Sync Error:', error);
  }
});

const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
