import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { blink } from '../../lib/blink';
import { 
  CreditCard, 
  FileText, 
  MessageSquare, 
  Users,
  TrendingUp,
  BarChart3,
  Database,
  Newspaper,
  Coins,
  Handshake,
  Sparkles,
  Zap,
  ArrowRight,
  Shield
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { toast } from 'react-hot-toast';
import { FinanceDashboard } from '../../components/finance/FinanceDashboard';

export const AdminDashboard = () => {
  const [stats, setStats] = useState({
    offers: 0,
    articles: 0,
    topics: 0,
    categories: 0,
    news: 0,
    crypto: 0
  });
  const [loading, setLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);

  const fetchStats = async () => {
    try {
      const db = blink.db as any;
      const [offers, arts, topics, cats, newsCount, cryptoCount] = await Promise.all([
        db.offers.count().catch(() => 0),
        db.articles.count().catch(() => 0),
        db.forumTopics.count().catch(() => 0),
        db.categories.count().catch(() => 0),
        db.news.count().catch(() => 0),
        db.cryptoRates.count().catch(() => 0)
      ]);
      setStats({ offers, articles: arts, topics, categories: cats, news: newsCount, crypto: cryptoCount });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleSeedData = async () => {
    if (!window.confirm('Это добавит демо-данные (категории, офферы, статьи). Продолжить?')) return;
    
    setIsSeeding(true);
    try {
      const db = blink.db as any;
      const categories = [
        { id: 'cat_1', name: 'Кредитные карты', slug: 'credit-cards', type: 'offer', description: 'Лучшие кредитные карты с кэшбэком' },
        { id: 'cat_2', name: 'Потребительские кредиты', slug: 'loans', type: 'offer', description: 'Кредиты на любые цели' },
        { id: 'cat_3', name: 'Личные финансы', slug: 'personal-finance', type: 'article', description: 'Советы по экономии и накоплению' },
        { id: 'cat_4', name: 'Инвестиции', slug: 'investments', type: 'article', description: 'Куда вложить деньги в 2026 году' },
        { id: 'cat_5', name: 'Общий раздел', slug: 'general', type: 'forum', description: 'Обсуждение любых финансовых тем' },
      ];

      for (const cat of categories) {
        await db.categories.upsert({ ...cat, user_id: 'system' });
      }

      const offers = [
        {
          id: 'off_1',
          title: 'Тинькофф Платинум',
          category_id: 'cat_1',
          description: 'Кредитный лимит до 1 000 000 ₽. Беспроцентный период до 55 дней. Кэшбэк до 30% у партнеров.',
          external_url: 'https://www.tinkoff.ru/cards/credit-cards/platinum/',
          rating: 4.9,
          is_featured: 1,
          user_id: 'system'
        },
        {
          id: 'off_2',
          title: 'Альфа-Карта 365 дней',
          category_id: 'cat_1',
          description: 'Год без процентов на покупки в первые 30 дней. Бесплатное обслуживание навсегда.',
          external_url: 'https://alfabank.ru/get-card/credit/lp/365days/',
          rating: 4.8,
          is_featured: 1,
          user_id: 'system'
        }
      ];

      for (const offer of offers) {
        await db.offers.upsert(offer);
      }

      toast.success('Демо-данные успешно добавлены!');
      fetchStats();
    } catch (error) {
      console.error(error);
      toast.error('Ошибка при заполнении данных');
    } finally {
      setIsSeeding(false);
    }
  };

  const cards = [
    { title: 'Всего офферов', value: stats.offers, icon: CreditCard, color: 'text-blue-500' },
    { title: 'Статей опубликовано', value: stats.articles, icon: FileText, color: 'text-green-500' },
    { title: 'Темы на форуме', value: stats.topics, icon: MessageSquare, color: 'text-purple-500' },
    { title: 'Новости', value: stats.news || 0, icon: Newspaper, color: 'text-red-500' },
  ];

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2 tracking-tight">Обзор платформы</h1>
          <p className="text-muted-foreground font-medium">Добро пожаловать в центр управления M-etod Hub</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="bg-primary/5 text-primary hover:bg-primary/10 border-primary/20">
            <Sparkles className="w-4 h-4 mr-2" />
            AI Инсайты
          </Button>
          <Button onClick={fetchStats} disabled={loading}>Обновить данные</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-8">
          <FinanceDashboard />
        </div>
        
        <div className="space-y-6">
          <Card className="border-none bg-gradient-to-br from-primary/10 to-accent/10 p-1">
            <CardContent className="bg-background/80 backdrop-blur-sm rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-yellow-500/10 text-yellow-500">
                  <Zap className="w-5 h-5" />
                </div>
                <h3 className="font-bold">Быстрые действия</h3>
              </div>
              <div className="space-y-3">
                <Button variant="outline" className="w-full justify-between text-left h-auto py-3 px-4 border-primary/10 hover:border-primary/30">
                  <span>Добавить новый оффер</span>
                  <ArrowRight className="w-4 h-4 opacity-50" />
                </Button>
                <Button variant="outline" className="w-full justify-between text-left h-auto py-3 px-4 border-primary/10 hover:border-primary/30">
                  <span>Сгенерировать статью</span>
                  <ArrowRight className="w-4 h-4 opacity-50" />
                </Button>
                <Button 
                  onClick={handleSeedData}
                  disabled={isSeeding}
                  variant="outline" 
                  className="w-full justify-between text-left h-auto py-3 px-4 border-primary/10 hover:border-primary/30"
                >
                  <span>Заполнить демо-данные</span>
                  <Database className="w-4 h-4 opacity-50" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none bg-muted/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary" />
                Безопасность и Статус
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Система</span>
                  <span className="text-green-500 font-bold flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    OK
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">База данных</span>
                  <span className="text-green-500 font-bold">Подключено</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Последний бэкап</span>
                  <span className="text-muted-foreground text-xs font-medium">Автоматически</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
