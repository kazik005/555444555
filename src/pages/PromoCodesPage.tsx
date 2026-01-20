import React, { useEffect, useState } from 'react';
import { dbAdapter } from '@/db';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Ticket, ExternalLink, Copy, Check } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface PromoCode {
  id: string;
  store_name: string;
  code: string;
  discount: string;
  description: string;
  expiry_date: string;
  link: string;
}

import { ShareButtons } from '../components/ShareButtons';

export const PromoCodesPage = () => {
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const fetchPromos = async () => {
      try {
        const db = dbAdapter as any;
        const data = await db.promoCodes.list();
        setPromos(data as PromoCode[]);
      } catch (error) {
        console.error('Fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPromos();
  }, []);

  const copyToClipboard = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    toast.success('Промокод скопирован!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="container mx-auto px-4 py-12 space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Актуальные промокоды</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Скидки и выгодные предложения от популярных магазинов и финансовых сервисов.
        </p>
        <div className="flex justify-center pt-2">
          <ShareButtons title="Актуальные промокоды 2026" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array(6).fill(0).map((_, i) => (
            <Card key={i} className="animate-pulse bg-muted/50 h-48 border-none" />
          ))
        ) : promos.length > 0 ? (
          promos.map((p) => (
            <Card key={p.id} className="group hover:shadow-xl transition-all border-none bg-muted/30">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-xl font-bold">{p.store_name}</CardTitle>
                <Badge className="bg-primary/10 text-primary border-none">{p.discount}</Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-2">{p.description}</p>
                <div className="flex items-center justify-between p-3 bg-background rounded-xl border-2 border-dashed border-primary/20">
                  <code className="text-lg font-bold tracking-wider">{p.code}</code>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => copyToClipboard(p.code, p.id)}
                    className="hover:bg-primary/10"
                  >
                    {copiedId === p.id ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground uppercase">Срок до: {p.expiry_date}</p>
              </CardContent>
              <CardFooter>
                <a href={p.link} target="_blank" rel="noopener noreferrer" className="w-full">
                  <Button className="w-full gap-2">
                    Перейти в магазин
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </a>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-full py-20 text-center text-muted-foreground italic">
            Промокодов пока нет. Заходите позже!
          </div>
        )}
      </div>
    </div>
  );
};
