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
    'https://www.rbc.ru/rss/rbc.rss',
    'https://www.banki.ru/xml/rss/news.xml'
  ],
  crypto: [
    'https://bits.media/rss/',
    'https://forklog.com/feed/',
    'https://ru.beincrypto.com/feed/'
  ]
};

async function rewriteWithAI(title: string, content: string) {
  if (!openai) {
    console.warn("OpenAI client not initialized.");
    return { title: title + " (Draft)", content };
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
    let parsed = JSON.parse(text);
    return { 
      title: parsed.title || title, 
      content: parsed.content || content 
    };
  } catch (error) {
    console.error("AI Rewrite error:", error);
    return { title: title, content: content };
  }
}

async function fetchFullContent(url: string) {
  try {
    const { data } = await axios.get(url, { 
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    const $ = cheerio.load(data);
    $('script, style, iframe, nav, footer, header, .ads, .social-share, .js-paywall, .banners').remove();
    
    let content = '';
    let imageUrl = '';

    const selectors = [
      '.article-text', '.news-text', '[data-module="article-body"]',
      'article', '.article', '.post-content', '.entry-content', '.js-mediator-article',
      '.article__text', '.article__content', '.post-text', '.content',
      '.news-item__content', '.article-body', '.post__content',
      '.text', '.body'
    ];
    
    for (const selector of selectors) {
      const el = $(selector);
      if (el.length > 0) {
        const text = el.text().trim();
        if (text.length > 100) {
          content = text;
          imageUrl = el.find('img').first().attr('src') || '';
          break;
        }
      }
    }

    if (!content) {
      content = $('p').map((i, el) => $(el).text()).get().join('\n').trim();
      imageUrl = $('img').first().attr('src') || '';
    }

    if (imageUrl && !imageUrl.startsWith('http')) {
      const parsedUrl = new URL(url);
      imageUrl = `${parsedUrl.protocol}//${parsedUrl.hostname}${imageUrl}`;
    }

    return { content: content.slice(0, 5000), imageUrl };
  } catch (error) {
    console.error(`Error fetching full content from ${url}:`, error);
    return { content: '', imageUrl: '' };
  }
}

router.post('/sync', async (req, res) => {
  const type = req.body.type === 'crypto' ? 'crypto' : 'finance';
  const urls = FEEDS[type as keyof typeof FEEDS];
  const results = [];

  try {
    for (const url of urls) {
      try {
        const response = await axios.get(url, { timeout: 10000 });
        const jsonObj = parser.parse(response.data);
        const channel = jsonObj.rss?.channel || jsonObj.feed;
        const items = channel?.item || channel?.entry || [];
        const feedItems = Array.isArray(items) ? items : [items];

        for (const item of feedItems.slice(0, 10)) {
          const link = typeof item.link === 'string' ? item.link : item.link?.href || '';
          if (!link) continue;
          
          const full = await fetchFullContent(link);
          results.push({
            title: item.title,
            original_content: full.content || item.description || '',
            image_url: full.imageUrl || '',
            source_url: link,
            category_id: type === 'crypto' ? 2 : 1 // Mapping to DB IDs
          });
        }
      } catch (err) {
        console.error(`Failed to fetch feed ${url}:`, err);
      }
    }
    res.json(results);
  } catch (error) {
    console.error("Sync error:", error);
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

router.post('/rewrite', async (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Title and content are required' });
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
    if (!title || !content || !category_id) return res.status(400).json({ error: 'Missing fields' });

    const result = await dbAdapter.news.create({
      title,
      content,
      category_id: Number(category_id),
      image_url: image_url || '',
      source_url: source_url || '',
      slug: title.toLowerCase().replace(/[^a-z0-9а-я]+/g, '-').slice(0, 100) + '-' + Math.random().toString(36).substring(2, 7),
      excerpt: content.slice(0, 200).replace(/<[^>]*>?/gm, ''),
      status: 'published',
      is_featured: false,
      views: 0,
      created_at: new Date()
    });
    res.json({ success: true, data: result });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/news/external', async (req, res) => {
  const type = req.query.type === 'crypto' ? 'crypto' : 'finance';
  const urls = FEEDS[type as keyof typeof FEEDS];
  try {
    const results = await Promise.all(urls.map(async url => {
      try {
        const response = await axios.get(url, { timeout: 5000 });
        const jsonObj = parser.parse(response.data);
        const items = jsonObj.rss?.channel?.item || [];
        return (Array.isArray(items) ? items : [items]).map((item: any) => ({
          title: item.title,
          link: item.link,
          pubDate: item.pubDate,
          description: item.description?.replace(/<[^>]*>?/gm, '').slice(0, 200),
          source: new URL(url).hostname
        }));
      } catch (e) { return []; }
    }));
    res.json(results.flat().sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()).slice(0, 15));
  } catch (error) {
    res.status(500).json({ error: 'Failed' });
  }
});

export default router;
