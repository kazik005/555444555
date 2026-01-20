import express from 'express';
import axios from 'axios';
import { XMLParser } from 'fast-xml-parser';

const router = express.Router();
const parser = XMLParser ? new XMLParser() : { parse: (str: string) => ({}) };

const FEEDS = {
  finance: [
    'https://www.vedomosti.ru/rss/news',
    'https://rg.ru/xml/rss/index.xml',
    'https://www.kommersant.ru/RSS/news.xml'
  ],
  crypto: [
    'https://bits.media/rss/',
    'https://forklog.com/feed/',
    'https://ru.beincrypto.com/feed/'
  ]
};

async function fetchRss(url: string) {
  try {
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
  } catch (error) {
    console.error(`Error fetching RSS from ${url}:`, error);
    return [];
  }
}

router.get('/news/external', async (req, res) => {
  const type = req.query.type === 'crypto' ? 'crypto' : 'finance';
  const urls = FEEDS[type as keyof typeof FEEDS];
  
  try {
    const results = await Promise.all(urls.map(url => fetchRss(url)));
    const allNews = results.flat().sort((a, b) => 
      new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
    ).slice(0, 15);
    
    res.json(allNews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch external news' });
  }
});

export default router;
