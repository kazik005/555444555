import React, { useEffect, useState } from 'react';
import { CurrencyWidget } from '../components/widgets/CurrencyWidget';
import { CryptoRates } from '../components/finance/CryptoRates';
import { ForumFeedWidget } from '../components/widgets/ForumFeedWidget';
import { CreditRating } from '../components/widgets/CreditRating';
import { LoanCalculator } from '../components/finance/LoanCalculator';
import { NewsletterSubscription } from '../components/widgets/NewsletterSubscription';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { CreditCard, ArrowRight, Star, TrendingUp, ShieldCheck, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FinanceDashboard } from '../components/finance/FinanceDashboard';
import { LiveSearch } from '../components/widgets/LiveSearch';

interface Offer {
  id: string;
  title: string;
  description: string;
  image_url: string;
  external_url: string;
  rating: number;
}

export const HomePage = () => {
  const [featuredOffers, setFeaturedOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const mockOffers = [
          {
            id: '1',
            title: 'Кредитная карта "Мир"',
            description: 'До 120 дней без процентов и кэшбэк на всё.',
            image_url: 'https://images.unsplash.com/photo-1540553016722-983e48a2cd10?w=800&q=80',
            external_url: 'https://google.com',
            rating: 4.9
          },
          {
            id: '2',
            title: 'Потребительский кредит',
            description: 'Ставки от 4.5% годовых. Одобрение за 2 минуты.',
            image_url: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&q=80',
            external_url: 'https://google.com',
            rating: 4.7
          }
        ];
        setFeaturedOffers(mockOffers as Offer[]);
      } catch (error) {
        console.error('Failed to fetch offers:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOffers();
  }, []);

  return (
    <div className="flex flex-col gap-12 pb-20">
      <section className="relative overflow-hidden pt-20 pb-12 bg-gradient-to-b from-primary/5 via-background to-background">
        <div className="container mx-auto px-4 text-center">
          <Badge variant="outline" className="mb-4 border-primary/20 bg-primary/5 text-primary py-1 px-4 text-xs font-semibold tracking-wide">
            НОВЫЕ ВОЗМОЖНОСТИ 2026
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Ваш путеводитель в мире <br />
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              финансовых решений
            </span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            M-etod Finance Hub — это агрегатор лучших финансовых предложений, экспертные статьи и сообщество единомышленников для вашего финансового роста.
          </p>
          <div className="mb-10 max-w-2xl mx-auto">
            <LiveSearch />
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/offers">
              <Button size="lg" className="h-12 px-8 bg-gradient-to-r from-primary to-accent shadow-lg shadow-primary/25 hover:opacity-90 transition-all hover:scale-105 active:scale-95">
                Выбрать оффер
                <CreditCard className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link to="/forum">
              <Button size="lg" variant="outline" className="h-12 px-8 hover:bg-muted/50 transition-all border-primary/20">
                Зайти на форум
              </Button>
            </Link>
          </div>
        </div>
        
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-30">
          <div className="absolute top-[-10%] left-[10%] w-64 h-64 rounded-full bg-primary/20 blur-[100px]" />
          <div className="absolute bottom-[10%] right-[10%] w-96 h-96 rounded-full bg-accent/20 blur-[120px]" />
        </div>
      </section>

      <div className="container mx-auto px-4">
        <div className="mb-16">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Финансовая аналитика</h2>
          </div>
          <FinanceDashboard />
        </div>
      </div>

      <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-4 space-y-8">
          <CurrencyWidget />
          <CryptoRates />
          <CreditRating />
          <LoanCalculator />
          <ForumFeedWidget />
          
          <Card className="bg-primary text-primary-foreground border-none shadow-xl overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <ShieldCheck className="w-24 h-24" />
            </div>
            <CardHeader>
              <CardTitle className="text-xl font-bold">Станьте автором</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm opacity-90 leading-relaxed">
                Делитесь своим опытом и зарабатывайте репутацию в нашем сообществе.
              </p>
            </CardContent>
            <CardFooter>
              <Button variant="secondary" className="w-full font-bold">Подробнее</Button>
            </CardFooter>
          </Card>
        </aside>

        <main className="lg:col-span-8 space-y-12">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                Лучшие предложения
              </h2>
              <Link to="/offers" className="text-primary hover:underline text-sm font-medium flex items-center gap-1">
                Все офферы
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {loading ? (
                Array(2).fill(0).map((_, i) => (
                  <Card key={i} className="animate-pulse bg-muted/50 h-[250px] border-none" />
                ))
              ) : featuredOffers.length > 0 ? (
                featuredOffers.map((offer) => (
                  <Card key={offer.id} className="group hover:shadow-2xl transition-all duration-300 border-none bg-muted/30">
                    <CardHeader className="pb-2">
                      <div className="w-full aspect-video rounded-xl bg-background overflow-hidden mb-4 relative">
                        {offer.image_url ? (
                          <img src={offer.image_url} alt={offer.title} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                            <CreditCard className="w-12 h-12 text-primary/40" />
                          </div>
                        )}
                        <div className="absolute top-2 right-2">
                          <Badge className="bg-background/80 backdrop-blur-sm text-foreground hover:bg-background border-none">
                            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500 mr-1" />
                            {offer.rating || 5.0}
                          </Badge>
                        </div>
                      </div>
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">{offer.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                        {offer.description}
                      </p>
                    </CardContent>
                    <CardFooter>
                      <a href={offer.external_url} target="_blank" rel="noopener noreferrer" className="w-full">
                        <Button className="w-full group-hover:translate-y-[-2px] transition-transform shadow-md">Оформить сейчас</Button>
                      </a>
                    </CardFooter>
                  </Card>
                ))
              ) : (
                <div className="col-span-2 py-12 bg-muted/20 rounded-2xl border-2 border-dashed border-border/50 text-center text-muted-foreground italic">
                  Пока здесь нет предложений
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: 'Быстро', desc: 'Моментальное одобрение большинства заявок', icon: Zap, color: 'text-orange-500' },
              { title: 'Надежно', desc: 'Только проверенные партнеры и банки', icon: ShieldCheck, color: 'text-blue-500' },
              { title: 'Выгодно', desc: 'Специальные условия для наших пользователей', icon: TrendingUp, color: 'text-green-500' },
            ].map((feature, i) => (
              <div key={i} className="p-6 rounded-2xl bg-background border shadow-sm hover:shadow-md transition-shadow">
                <feature.icon className={`w-10 h-10 mb-4 ${feature.color}`} />
                <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>

          <NewsletterSubscription />
        </main>
      </div>
    </div>
  );
};
