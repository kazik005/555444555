import React, { useEffect, useState } from 'react';
import { CryptoRates } from '../components/finance/CryptoRates';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Coins, TrendingUp, ShieldCheck, Wallet } from 'lucide-react';

export const CryptoPage = () => {
  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Криптовалютный монитор</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Актуальные курсы популярных криптовалют и аналитика рынка в реальном времени.
        </p>
      </div>

      <CryptoRates />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="border-none shadow-lg bg-muted/30">
          <CardHeader>
            <ShieldCheck className="w-10 h-10 text-primary mb-2" />
            <CardTitle>Безопасность</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Советы по безопасному хранению активов и выбору кошельков.</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-lg bg-muted/30">
          <CardHeader>
            <TrendingUp className="w-10 h-10 text-green-500 mb-2" />
            <CardTitle>Аналитика</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Ежедневные обзоры рынка и прогнозы от наших экспертов.</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-lg bg-muted/30">
          <CardHeader>
            <Wallet className="w-10 h-10 text-blue-500 mb-2" />
            <CardTitle>Инвестиции</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Подборки перспективных проектов и стратегии портфельного инвестирования.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
