import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ArrowRightLeft, Coins, RefreshCcw } from 'lucide-react';
import { blink } from '../../lib/blink';

export const CryptoConverter = () => {
  const [amount, setAmount] = useState<string>('1');
  const [fromCurrency, setFromCurrency] = useState('BTC');
  const [toCurrency, setToCurrency] = useState('USD');
  const [result, setResult] = useState<number | null>(null);
  const [rates, setRates] = useState<any>({});

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const db = blink.db as any;
        const cryptoData = await db.cryptoRates.list();
        const fiatData = await db.currencyRates.list();
        
        const newRates: any = { USD: 1 };
        cryptoData.forEach((c: any) => newRates[c.symbol] = c.price);
        fiatData.forEach((f: any) => {
           if (f.code === 'USD') return;
           // If rate is RUB/USD, we want USD/RUB for conversion logic
           newRates[f.code] = 1 / f.rate; 
        });
        
        // Add some defaults if empty
        if (!newRates['BTC']) newRates['BTC'] = 68000;
        if (!newRates['RUB']) newRates['RUB'] = 0.011;

        setRates(newRates);
      } catch (error) {
        console.error('Rates fetch error:', error);
      }
    };
    fetchRates();
  }, []);

  const handleConvert = () => {
    if (!amount || isNaN(Number(amount))) return;
    const fromRate = rates[fromCurrency] || 1;
    const toRate = rates[toCurrency] || 1;
    const converted = (Number(amount) * fromRate) / toRate;
    setResult(converted);
  };

  useEffect(() => {
    handleConvert();
  }, [amount, fromCurrency, toCurrency, rates]);

  return (
    <Card className="border-none shadow-xl bg-gradient-to-br from-background to-muted/30 overflow-hidden relative">
      <div className="absolute top-0 right-0 p-4 opacity-5">
        <ArrowRightLeft className="w-24 h-24" />
      </div>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Coins className="w-5 h-5 text-primary" />
          Крипто-конвертер
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3 items-end">
          <div className="md:col-span-3 space-y-2">
            <label className="text-xs font-medium text-muted-foreground uppercase">Сумма</label>
            <Input 
              type="number" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="h-11 font-bold text-lg"
            />
          </div>
          <div className="md:col-span-2 space-y-2">
            <label className="text-xs font-medium text-muted-foreground uppercase">Из</label>
            <Select value={fromCurrency} onValueChange={setFromCurrency}>
              <SelectTrigger className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
                <SelectItem value="SOL">Solana (SOL)</SelectItem>
                <SelectItem value="TON">Toncoin (TON)</SelectItem>
                <SelectItem value="USD">USD ($)</SelectItem>
                <SelectItem value="RUB">RUB (₽)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="md:col-span-2 space-y-2">
            <label className="text-xs font-medium text-muted-foreground uppercase">В</label>
            <Select value={toCurrency} onValueChange={setToCurrency}>
              <SelectTrigger className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD ($)</SelectItem>
                <SelectItem value="RUB">RUB (₽)</SelectItem>
                <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {result !== null && (
          <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 text-center animate-in fade-in slide-in-from-bottom-2 duration-300">
            <p className="text-sm text-muted-foreground mb-1">Результат конвертации:</p>
            <div className="text-2xl font-bold text-primary">
              {result.toLocaleString(undefined, { maximumFractionDigits: 8 })} {toCurrency}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
