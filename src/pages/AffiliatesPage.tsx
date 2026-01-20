import React, { useEffect, useState } from 'react';
import { blink } from '../lib/blink';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ExternalLink, ArrowRight, Wallet } from 'lucide-react';

interface Affiliate {
  id: string;
  title: string;
  description: string;
  image_url: string;
  external_url: string;
  payout: string;
}

export const AffiliatesPage = () => {
  const [items, setItems] = useState<Affiliate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const db = blink.db as any;
        if (db && db.affiliates) {
          const data = await db.affiliates.list().catch(() => []);
          setItems(data as Affiliate[]);
        } else {
          setItems([]);
        }
      } catch (e) {
        console.error('Affiliates fetch error:', e);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold">Партнерские программы</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Зарабатывайте на финансовых офферах вместе с нашими партнерами. Лучшие условия и выплаты.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={`affiliate-skeleton-${i}`} className="h-64 rounded-2xl bg-muted animate-pulse" />
          ))
        ) : items.length > 0 ? (
          items.map((item, index) => (
            <Card key={item.id || `affiliate-${index}`} className="group overflow-hidden border-none shadow-lg hover:shadow-xl transition-all rounded-2xl">
              <div className="h-40 overflow-hidden relative bg-muted">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Wallet className="w-12 h-12 text-muted-foreground/20" />
                  </div>
                )}
                <div className="absolute top-4 right-4 bg-background/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary border border-primary/20">
                  {item.payout}
                </div>
              </div>
              <CardContent className="p-6 space-y-4">
                <h3 className="text-xl font-bold line-clamp-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-3 min-h-[60px]">
                  {item.description}
                </p>
                <Button className="w-full gap-2 rounded-xl h-11" onClick={() => window.open(item.external_url, '_blank')}>
                  Начать зарабатывать <ExternalLink className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-20 bg-muted/10 rounded-2xl border-2 border-dashed">
            <Wallet className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">Программ пока нет.</p>
          </div>
        )}
      </div>
    </div>
  );
};
