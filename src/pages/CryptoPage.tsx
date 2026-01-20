import React from 'react';
import { Coins, TrendingUp, Info } from 'lucide-react';
import { CryptoRates } from '../components/finance/CryptoRates';
import { CryptoConverter } from '../components/finance/CryptoConverter';
import { Card } from '../components/ui/card';

export const CryptoPage = () => {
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
