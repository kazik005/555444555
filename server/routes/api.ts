import express, { Request, Response } from 'express';
import { dbAdapter } from '../db/server.js';

const router = express.Router();

const handleRequest = (fn: (req: Request) => Promise<any>) => async (req: Request, res: Response) => {
  try {
    const result = await fn(req);
    res.json(result);
  } catch (error: any) {
    console.error('API Error:', error);
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
};

router.get('/categories', handleRequest(() => dbAdapter.categories.list({})));
router.get('/categories/:id', handleRequest((req) => dbAdapter.categories.get(Number(req.params.id))));
router.post('/categories', handleRequest((req) => dbAdapter.categories.create(req.body)));
router.put('/categories/:id', handleRequest((req) => dbAdapter.categories.update(Number(req.params.id), req.body)));
router.delete('/categories/:id', handleRequest((req) => dbAdapter.categories.delete(Number(req.params.id))));

router.get('/articles', handleRequest(() => dbAdapter.articles.list({})));
router.get('/articles/:id', handleRequest((req) => dbAdapter.articles.get(Number(req.params.id))));
router.post('/articles', handleRequest((req) => dbAdapter.articles.create(req.body)));
router.put('/articles/:id', handleRequest((req) => dbAdapter.articles.update(Number(req.params.id), req.body)));
router.delete('/articles/:id', handleRequest((req) => dbAdapter.articles.delete(Number(req.params.id))));

router.get('/news', handleRequest((req) => {
  const { category_id } = req.query;
  const params: any = {
    orderBy: { created_at: 'desc' },
    limit: 50
  };
  if (category_id) {
    params.where = (n: any, { eq }: any) => eq(n.category_id, category_id);
  }
  return dbAdapter.news.list(params);
}));
router.get('/news/:id', handleRequest((req) => dbAdapter.news.get(Number(req.params.id))));
router.post('/news', handleRequest((req) => dbAdapter.news.create(req.body)));
router.put('/news/:id', handleRequest((req) => dbAdapter.news.update(Number(req.params.id), req.body)));
router.delete('/news/:id', handleRequest((req) => dbAdapter.news.delete(Number(req.params.id))));

router.get('/offers', handleRequest(() => dbAdapter.offers.list({})));
router.get('/offers/:id', handleRequest((req) => dbAdapter.offers.get(Number(req.params.id))));
router.post('/offers', handleRequest((req) => dbAdapter.offers.create(req.body)));
router.put('/offers/:id', handleRequest((req) => dbAdapter.offers.update(Number(req.params.id), req.body)));
router.delete('/offers/:id', handleRequest((req) => dbAdapter.offers.delete(Number(req.params.id))));

router.get('/affiliates', handleRequest(() => dbAdapter.affiliates.list({})));
router.get('/affiliates/:id', handleRequest((req) => dbAdapter.affiliates.get(Number(req.params.id))));
router.post('/affiliates', handleRequest((req) => dbAdapter.affiliates.create(req.body)));
router.put('/affiliates/:id', handleRequest((req) => dbAdapter.affiliates.update(Number(req.params.id), req.body)));
router.delete('/affiliates/:id', handleRequest((req) => dbAdapter.affiliates.delete(Number(req.params.id))));

router.get('/rates', handleRequest(() => dbAdapter.rates.list({})));
router.put('/rates/:id', handleRequest((req) => dbAdapter.rates.update(Number(req.params.id), req.body)));
router.delete('/rates/:id', handleRequest((req) => dbAdapter.rates.delete(Number(req.params.id))));

router.get('/promo-codes', handleRequest(() => dbAdapter.promoCodes.list({})));
router.post('/promo-codes', handleRequest((req) => dbAdapter.promoCodes.create(req.body)));
router.put('/promo-codes/:id', handleRequest((req) => dbAdapter.promoCodes.update(Number(req.params.id), req.body)));
router.delete('/promo-codes/:id', handleRequest((req) => dbAdapter.promoCodes.delete(Number(req.params.id))));

router.post('/news/sync', async (req: Request, res: Response) => {
  try {
    const { type } = req.body;
    let sourceUrl = type === 'crypto' ? 'https://forklog.com/news' : 'https://www.banki.ru/news/';
    
    // Using a simplified mock for sync since we don't have a backend scraper service fully set up
    // In a real scenario, this would call a scraping service
    res.json([
      {
        title: `Тестовая новость (${type})`,
        source_url: sourceUrl,
        original_content: "Содержание тестовой новости для рерайта AI",
        image_url: "",
        category_id: 1
      }
    ]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/news/rewrite', async (req: Request, res: Response) => {
  try {
    const { title, content } = req.body;
    // Here we should call AI, but since we are on server side, we can use OpenAI directly if configured
    // For now, returning a simulated response to unblock the UI
    res.json({
      title: "AI: " + title,
      content: "AI Рерайт: " + content
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/news/publish', handleRequest(async (req) => {
  const { title, content, category_id, image_url, source_url } = req.body;
  const slug = (title.toLowerCase().replace(/[^a-z0-9а-яё\s-]/gi, '').replace(/\s+/g, '-') + '-' + Date.now().toString().slice(-4));
  return dbAdapter.news.create({
    title,
    content,
    slug,
    categoryId: Number(category_id),
    imageUrl: image_url,
    sourceUrl: source_url,
    status: 'published'
  });
}));

export default router;
