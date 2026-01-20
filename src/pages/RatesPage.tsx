import React, { useEffect, useState } from 'react';
import { dbAdapter } from '../db';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { TrendingUp, Clock, Info } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface Rate {
  id: number;
  code: string;
  name: string;
  rate: number;
  updatedAt: string | null;
}

import { ShareButtons } from '../components/ShareButtons';

export const RatesPage = () => {
  const [rates, setRates] = useState<Rate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const data = await dbAdapter.rates.list();
        setRates(data as any as Rate[]);
      } catch (error) {
        console.error('Failed to fetch rates:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRates();
  }, []);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center text-primary mx-auto shadow-inner">
            <TrendingUp className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Курсы валют</h1>
          <p className="text-muted-foreground text-lg">Актуальные данные Центрального Банка РФ</p>
          <div className="flex justify-center pt-2">
            <ShareButtons title="Курсы валют ЦБ РФ" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading ? (
            Array(4).fill(0).map((_, i) => (
              <Card key={i} className="animate-pulse bg-muted/50 h-32 border-none" />
            ))
          ) : rates.length > 0 ? (
            rates.map((rate) => (
              <Card key={rate.id} className="border-none shadow-lg bg-gradient-to-br from-background to-muted/20 overflow-hidden group hover:scale-[1.02] transition-transform">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center font-bold text-primary">
                      {rate.code}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{rate.name}</CardTitle>
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Обновлено: {rate.updatedAt ? format(new Date(rate.updatedAt), 'dd.MM HH:mm', { locale: ru }) : 'недавно'}
                      </div>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-primary">
                    {rate.rate.toFixed(2)} ₽
                  </div>
                </CardHeader>
              </Card>
            ))
          ) : (
            <div className="col-span-full py-20 text-center bg-muted/20 rounded-3xl border-2 border-dashed border-border/50">
              <Info className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p className="text-muted-foreground italic font-medium">Данные по курсам валют скоро появятся</p>
            </div>
          )}
        </div>

        <Card className="bg-primary/5 border-none p-6">
          <div className="flex items-start gap-4">
            <div className="mt-1 bg-primary/10 p-2 rounded-lg">
              <Info className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h4 className="font-bold text-foreground">Дисклеймер</h4>
              <p className="text-sm text-muted-foreground leading-relaxed mt-1">
                Информация о курсах валют носит ознакомительный характер и не является публичной офертой. 
                Актуальные курсы для совершения операций уточняйте в отделениях соответствующих банков.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
