import express, { Request, Response } from 'express';
import { dbAdapter } from '../db/server.js';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = process.env.SESSION_SECRET || 'your-secret-key';

router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  console.log('Login attempt:', { email });
  if (!email || !password) {
    return res.status(400).json({ error: 'Email и пароль обязательны' });
  }
  try {
    // В реальном приложении здесь должна быть проверка хеша пароля
    const user = { id: '1', email, displayName: 'User', role: email === 'greef295@yandex.ru' ? 'admin' : 'user' };
    const token = jwt.sign(user, JWT_SECRET, { expiresIn: '24h' });
    console.log('Login success:', { email, role: user.role });
    
    // Прямая установка заголовка для предотвращения кеширования
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.json({ user, token });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

router.post('/register', async (req: Request, res: Response) => {
  const { email, password, displayName } = req.body;
  try {
    const user = { id: Date.now().toString(), email, displayName, role: 'user' };
    const token = jwt.sign(user, JWT_SECRET, { expiresIn: '24h' });
    res.json({ user, token });
  } catch (error: any) {
    res.status(500).json({ error: 'Ошибка регистрации' });
  }
});

router.get('/me', (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Не авторизован' });
  try {
    const user = jwt.verify(token, JWT_SECRET);
    res.json({ user });
  } catch {
    res.status(401).json({ error: 'Сессия истекла' });
  }
});

router.get('/social/:provider', (req: Request, res: Response) => {
  const { provider } = req.params;
  // Здесь должна быть логика перенаправления на OAuth провайдера
  // Для примера просто возвращаем успех
  res.json({ message: `Перенаправление на ${provider}...` });
});

export default router;
