import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { TrendingUp, TrendingDown, Coins, ArrowRightLeft } from 'lucide-react';
import { blink } from '../../lib/blink';
import { cn } from '../../lib/utils';

interface CryptoRate {
  id: string;
  name: string;
  symbol: string;
  price: number;
  change_24h: number;
}

export const CryptoRates = () => {
  const [rates, setRates] = useState<CryptoRate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRates = async () => {
      try {
        // In a real app, we'd fetch from a crypto API, but for MVP we'll use Blink DB or mock data if not seeded
        const db = blink.db as any;
        let data = [];
        try {
          data = await db.cryptoRates.list();
        } catch (dbError) {
          console.warn('Database table cryptoRates might not exist yet:', dbError);
        }
        
        if (data.length === 0) {
          // Fallback demo data
          data = [
            { id: '1', name: 'Bitcoin', symbol: 'BTC', price: 68500.42, change_24h: 2.45 },
            { id: '2', name: 'Ethereum', symbol: 'ETH', price: 3450.12, change_24h: -1.2 },
            { id: '3', name: 'Solana', symbol: 'SOL', price: 145.85, change_24h: 5.67 },
            { id: '4', name: 'Toncoin', symbol: 'TON', price: 7.23, change_24h: 0.45 },
          ];
        }
        setRates(data);
      } catch (error) {
        console.error('Failed to fetch crypto rates:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRates();
    const interval = setInterval(fetchRates, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  if (loading && rates.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <Card key={i} className="animate-pulse bg-muted/50 h-24" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {rates.map((rate) => (
        <Card key={rate.id} className="border-none shadow-sm hover:shadow-md transition-all group overflow-hidden bg-background">
          <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between space-y-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Coins className="w-4 h-4 text-primary" />
              </div>
              <div>
                <CardTitle className="text-sm font-bold">{rate.symbol}</CardTitle>
                <p className="text-[10px] text-muted-foreground uppercase">{rate.name}</p>
              </div>
            </div>
            {rate.change_24h >= 0 ? (
              <TrendingUp className="w-4 h-4 text-green-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500" />
            )}
          </CardHeader>
          <CardContent className="p-4 pt-2">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold">
                ${rate.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
              <span className={cn(
                "text-xs font-medium",
                rate.change_24h >= 0 ? "text-green-500" : "text-red-500"
              )}>
                {rate.change_24h >= 0 ? '+' : ''}{rate.change_24h}%
              </span>
            </div>
          </CardContent>
          <div className="absolute -right-2 -bottom-2 opacity-[0.05] group-hover:opacity-[0.08] transition-opacity">
            <Coins className="w-16 h-16" />
          </div>
        </Card>
      ))}
    </div>
  );
};
