import React from 'react';
import { Coins, TrendingUp, Info } from 'lucide-react';
import { CryptoRates } from '../components/finance/CryptoRates';
import { CryptoConverter } from '../components/finance/CryptoConverter';
import { Card } from '../components/ui/card';
import { useEffect, useState } from 'react';
import { dbAdapter } from '../db';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/button';

export const CryptoPage = () => {
  const [externalNews, setExternalNews] = useState<any[]>([]);
  const [loadingNews, setLoadingNews] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await (dbAdapter as any).externalNews.sync('crypto');
      alert('Крипто-новости успешно обновлены и рерайтнуты AI');
      window.location.reload();
    } catch (error) {
      alert('Ошибка при синхронизации');
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    const fetchNews = async () => {
      setLoadingNews(true);
      try {
        const data = await (dbAdapter as any).externalNews.list('crypto');
        setExternalNews(data);
      } catch (error) {
        console.error('Failed to fetch crypto news:', error);
      } finally {
        setLoadingNews(false);
      }
    };
    fetchNews();
  }, []);

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-yellow-500/10 px-4 py-2 rounded-full mb-4">
          <Coins className="w-5 h-5 text-yellow-500" />
          <span className="text-sm font-semibold text-yellow-600">Криптовалюты</span>
        </div>
        <h1 className="text-4xl font-bold mb-4">Крипто-мониторинг</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Актуальные курсы, аналитика и инструменты для работы с криптовалютами
        </p>
      </div>

      <div className="space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 rounded-lg bg-yellow-500/10">
                <TrendingUp className="w-6 h-6 text-yellow-500" />
              </div>
              <h2 className="text-2xl font-bold">Рыночные котировки</h2>
            </div>
            <CryptoRates />
          </div>
          <div>
            <CryptoConverter />
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-yellow-500" />
              <h2 className="text-2xl font-bold">Крипто-новости</h2>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleSync} 
              disabled={syncing}
              className="gap-2"
            >
              {syncing ? 'Синхронизация...' : 'Обновить AI новости'}
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loadingNews ? (
               Array(3).fill(0).map((_, i) => (
                <Card key={`ext-skeleton-${i}`} className="animate-pulse bg-muted/30 h-[200px]" />
              ))
            ) : externalNews.map((item, idx) => (
              <Card key={idx} className="p-4 border-none bg-muted/20 hover:bg-muted/30 transition-colors">
                <div className="text-[10px] font-bold text-yellow-600 uppercase mb-2">{item.source}</div>
                <h3 className="font-bold mb-2 line-clamp-2 leading-tight h-10">{item.title}</h3>
                <p className="text-xs text-muted-foreground line-clamp-3 mb-4">{item.description}</p>
                <div className="flex items-center justify-between">
                  <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-xs text-yellow-600 font-bold hover:underline flex items-center gap-1">
                    Читать полностью <ArrowRight className="w-3 h-3" />
                  </a>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <Card className="bg-primary/5 border-none p-6 mt-12">
          <div className="flex items-start gap-4">
            <div className="mt-1 bg-primary/10 p-2 rounded-lg">
              <Info className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h4 className="font-bold text-foreground">Информация о данных</h4>
              <p className="text-sm text-muted-foreground leading-relaxed mt-1">
                Данные по криптовалютам обновляются в режиме реального времени и предоставляются ведущими мировыми биржами. 
                Пожалуйста, помните, что инвестиции в криптовалюты сопряжены с высокими рисками.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
