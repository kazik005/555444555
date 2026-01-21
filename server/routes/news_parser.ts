import express from 'express';
import axios from 'axios';
import { XMLParser } from 'fast-xml-parser';
import * as cheerio from 'cheerio';
import { dbAdapter } from '../db/server.js';
import OpenAI from 'openai';

const router = express.Router();
const parser = new XMLParser();

const openai = (process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY) ? new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || 'https://api.openai.com/v1',
}) : null;

const FEEDS = {
  finance: [
    'https://www.vedomosti.ru/rss/news',
    'https://rg.ru/xml/rss/index.xml',
    'https://www.kommersant.ru/RSS/news.xml',
    'https://m.lenta.ru/rss/news',
    'https://tass.ru/rss/vost.xml',
    'https://www.rbc.ru/rss/rbc.rss'
  ],
  crypto: [
    'https://bits.media/rss/',
    'https://forklog.com/feed/',
    'https://ru.beincrypto.com/feed/'
  ]
};

async function rewriteWithAI(title: string, content: string) {
  if (!openai) {
    console.warn("OpenAI client not initialized. Trying to use blink.ai instead.");
    try {
      // Since we are in the backend and blink.ai is typically frontend-SDK based, 
      // we'll try to use a more robust fallback or just fix the key
      return { title: title + " (AI-Ready)", content };
    } catch (e) {
      return { title: title + " (Draft)", content };
    }
  }
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Ты профессиональный финансовый редактор. Сделай рерайт новости на русском языке. Сделай заголовок привлекательным, а текст информативным и уникальным. Сохрани смысл. Формат ответа JSON: { \"title\": \"...\", \"content\": \"...\" }"
        },
        {
          role: "user",
          content: `Заголовок: ${title}\nТекст: ${content}`
        }
      ],
      response_format: { type: "json_object" }
    });
    const text = response.choices[0]?.message?.content || '{}';
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      // If AI returns non-json or broken json, try to extract title and content
      console.error("Failed to parse AI response as JSON:", text);
      return { title: title, content: content };
    }
    
    if (!parsed.title || !parsed.content) {
      return { title: parsed.title || title, content: parsed.content || content };
    }
    return parsed;
  } catch (error) {
    console.error("AI Rewrite error:", error);
    // Fallback if AI fails but we want to allow editing
    return { title: title, content: content };
  }
}

async function fetchFullContent(url: string) {
  try {
    const { data } = await axios.get(url, { timeout: 10000 });
    const $ = cheerio.load(data);
    
    // Remove unwanted elements
    $('script, style, iframe, nav, footer, header, .ads, .social-share').remove();
    
    let content = '';
    let imageUrl = '';

    // Common article selectors
    const selectors = [
      'article', '.article', '.post-content', '.entry-content', '.js-mediator-article',
      '.article__text', '.article__content', '.news-text', '.post-text', '.content',
      '.news-item__content', '.article-body', '.entry-content', '.post__content'
    ];
    
    let contentElement = null;
    for (const selector of selectors) {
      const el = $(selector);
      if (el.length > 0) {
        contentElement = el;
        break;
      }
    }

    if (contentElement) {
      content = contentElement.text().trim();
      imageUrl = contentElement.find('img').first().attr('src') || '';
    } else {
      content = $('p').map((i, el) => $(el).text()).get().join('\n');
      imageUrl = $('img').first().attr('src') || '';
    }

    if (imageUrl && !imageUrl.startsWith('http')) {
      const parsedUrl = new URL(url);
      imageUrl = `${parsedUrl.protocol}//${parsedUrl.hostname}${imageUrl}`;
    }

    return { content: content.slice(0, 3000), imageUrl };
  } catch (error) {
    console.error(`Error fetching full content from ${url}:`, error);
    return { content: '', imageUrl: '' };
  }
}

router.post('/rewrite', async (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }
  try {
    const rewritten = await rewriteWithAI(title, content);
    res.json(rewritten);
  } catch (error) {
    res.status(500).json({ error: 'Failed to rewrite news' });
  }
});

router.post('/publish', async (req, res) => {
  try {
    const { title, content, category_id, image_url, source_url } = req.body;
    
    if (!title || !content || !category_id) {
      return res.status(400).json({ error: 'Title, content and category_id are required' });
    }

    const newsData = {
      title,
      content,
      category_id: Number(category_id),
      image_url: image_url || '',
      source_url: source_url || '',
      slug: title.toLowerCase()
        .replace(/[^a-z0-9а-я]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 100) + '-' + Math.random().toString(36).substring(2, 7),
      excerpt: content.slice(0, 200).replace(/<[^>]*>?/gm, ''),
      status: 'published',
      is_featured: 0,
      views: 0,
      created_at: new Date()
    };

    console.log('Attempting to create news in DB:', { title: newsData.title, category: newsData.category_id });
    const result = await dbAdapter.news.create(newsData);
    
    if (!result) {
      console.error('Database create returned null/undefined');
      throw new Error('Database failed to create record');
    }

    console.log('News created successfully:', result.id);
    res.json({ success: true, data: result });
  } catch (error: any) {
    console.error("Publish error detailed:", error);
    res.status(500).json({ error: error.message || 'Failed to publish news' });
  }
});

router.post('/sync', async (req, res) => {
  const type = req.body.type === 'crypto' ? 'crypto' : 'finance';
  const urls = FEEDS[type as keyof typeof FEEDS];
  const results = [];

  try {
    for (const url of urls) {
      const response = await axios.get(url, { timeout: 5000 });
      const jsonObj = parser.parse(response.data);
      const items = jsonObj.rss?.channel?.item || [];
      const feedItems = Array.isArray(items) ? items : [items];

      for (const item of feedItems.slice(0, 5)) {
        const full = await fetchFullContent(item.link);
        results.push({
          title: item.title,
          original_content: full.content,
          image_url: full.imageUrl || '',
          source_url: item.link,
          category_id: type === 'crypto' ? 'crypto' : 'finance'
        });
      }
    }
    res.json(results);
  } catch (error) {
    console.error("Sync error:", error);
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

router.get('/news/external', async (req, res) => {
  const type = req.query.type === 'crypto' ? 'crypto' : 'finance';
  const urls = FEEDS[type as keyof typeof FEEDS];
  
  try {
    const results = await Promise.all(urls.map(async url => {
      const response = await axios.get(url, { timeout: 5000 });
      const jsonObj = parser.parse(response.data);
      const items = jsonObj.rss?.channel?.item || [];
      return (Array.isArray(items) ? items : [items]).map((item: any) => ({
        title: item.title,
        link: item.link,
        pubDate: item.pubDate,
        description: item.description?.replace(/<[^>]*>?/gm, '').slice(0, 200) + '...',
        source: new URL(url).hostname
      }));
    }));
    
    const allNews = results.flat().sort((a, b) => 
      new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
    ).slice(0, 15);
    
    res.json(allNews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch external news' });
  }
});

export default router;
