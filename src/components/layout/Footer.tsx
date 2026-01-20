import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { blink } from '../../lib/blink';
import { toast } from 'react-hot-toast';
import { Mail, Loader2 } from 'lucide-react';

export const Footer = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      toast.error('Введите корректный email');
      return;
    }

    setLoading(true);
    try {
      // Using generic access to db as newsletterSubscriptions might not be in the type definition
      const db = blink.db as any;
      const existing = await db.newsletterSubscriptions.list({
        where: { email },
        limit: 1
      });

      if (existing && existing.length > 0) {
        toast.error('Вы уже подписаны на рассылку');
        setLoading(false);
        return;
      }

      await db.newsletterSubscriptions.create({
        id: crypto.randomUUID(),
        email,
        isActive: 1,
        userId: 'anonymous'
      });

      toast.success('Вы успешно подписались!');
      setEmail('');
    } catch (error) {
      toast.error('Ошибка подписки');
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="w-full border-t bg-gradient-to-b from-muted/30 to-background py-16 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[100px] -z-10" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/5 blur-[100px] -z-10" />
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4 group shrink-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary via-primary/80 to-accent flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary/20 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:shadow-primary/40">
                M
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tight bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent leading-none">
                  M-etod Hub
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 leading-none mt-1">
                  Finance portal
                </span>
              </div>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs mt-4">
              Ваш надежный партнер в мире финансов. Лучшие офферы, актуальные статьи и живое сообщество.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Навигация</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/offers" className="hover:text-primary transition-colors">Офферы</Link></li>
              <li><Link to="/articles" className="hover:text-primary transition-colors">Статьи</Link></li>
              <li><Link to="/forum" className="hover:text-primary transition-colors">Форум</Link></li>
              <li><Link to="/rates" className="hover:text-primary transition-colors">Курсы валют</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Информация</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/about" className="hover:text-primary transition-colors">О проекте</Link></li>
              <li><Link to="/contacts" className="hover:text-primary transition-colors">Контакты</Link></li>
              <li><Link to="/privacy" className="hover:text-primary transition-colors">Политика конфиденциальности</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Подписка на новости
            </h3>
            <p className="text-sm text-muted-foreground mb-3">
              Получайте лучшие предложения на email
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <Input
                type="email"
                placeholder="Ваш email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 h-9 text-sm"
              />
              <Button type="submit" size="sm" disabled={loading} className="h-9">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'OK'}
              </Button>
            </form>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} M-etod Finance Hub. Все права защищены.</p>
        </div>
      </div>
    </footer>
  );
};
