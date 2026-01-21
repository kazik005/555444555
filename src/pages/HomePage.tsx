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
import { CreditCard, ArrowRight, Star, TrendingUp, ShieldCheck, Zap, Calculator } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LiveSearch } from '../components/widgets/LiveSearch';
import { LoanComparison } from '../components/finance/LoanComparison';
import { dbAdapter } from '../db/client';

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
        const data = await dbAdapter.offers.list();
        if (data && data.length > 0) {
          setFeaturedOffers(data.filter((o: any) => o.is_featured).slice(0, 2));
        } else {
          // Fallback mock
          setFeaturedOffers([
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
          ]);
        }
      } catch (error) {
        console.error('Failed to fetch offers:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOffers();
  }, []);

  return (
    <div className="flex flex-col gap-8 md:gap-16 pb-20">
      <section className="relative overflow-hidden pt-12 md:pt-24 pb-8 md:pb-16">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,50,255,0.1),rgba(255,255,255,0))]" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <Badge variant="outline" className="mb-4 md:mb-6 border-primary/30 bg-primary/10 text-primary py-1.5 px-4 md:px-6 text-[10px] md:text-xs font-bold tracking-[0.2em] uppercase">
            Финансовый Хаб №1 в России
          </Badge>
          <h1 className="text-3xl sm:text-4xl md:text-7xl font-black tracking-tighter mb-4 md:mb-8 leading-[1.1]">
            Будущее ваших <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-primary via-blue-500 to-accent bg-clip-text text-transparent drop-shadow-sm">
              финансов начинается здесь
            </span>
          </h1>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto mb-8 md:mb-10 leading-relaxed px-4">
            M-etod Finance Hub — это агрегатор лучших финансовых предложений, экспертные статьи и сообщество единомышленников для вашего финансового роста.
          </p>
          <div className="mb-8 md:mb-10 max-w-2xl mx-auto px-2">
            <LiveSearch />
          </div>
          <div className="flex flex-col sm:flex-row justify-center gap-3 md:gap-4 px-4">
            <Link to="/offers" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:h-12 px-8 bg-gradient-to-r from-primary to-accent shadow-lg shadow-primary/25 hover:opacity-90 transition-all hover:scale-105 active:scale-95 font-bold">
                Выбрать оффер
                <CreditCard className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link to="/forum" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:h-12 px-8 hover:bg-muted/50 transition-all border-primary/20 font-bold">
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
        <div className="mb-12 md:mb-16">
          <div className="flex items-center gap-2 mb-6">
            <Calculator className="w-6 h-6 text-primary" />
            <h2 className="text-2xl md:text-3xl font-black tracking-tighter">Сравнение займов и кредитов</h2>
          </div>
          <div className="overflow-x-auto -mx-4 px-4 pb-4">
            <LoanComparison />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-4 space-y-8">
          <CurrencyWidget />
          <CryptoRates />
          <CreditRating />
          <LoanCalculator />
          <ForumFeedWidget />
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

          <NewsletterSubscription />
        </main>
      </div>
    </div>
  );
};
