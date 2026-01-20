import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { 
  Calculator, 
  Check, 
  Info, 
  ArrowRight,
  ShieldCheck,
  Zap,
  Clock
} from 'lucide-react';

const loans = [
  {
    id: 'l1',
    bank: 'Тинькофф',
    name: 'Кредит Наличными',
    minRate: 4.5,
    maxAmount: 5000000,
    term: 'до 5 лет',
    features: ['Без справок', 'Решение за 2 мин', 'Доставка карты'],
    logo: 'https://images.unsplash.com/photo-1540553016722-983e48a2cd10?w=100&q=80'
  },
  {
    id: 'l2',
    bank: 'Альфа-Банк',
    name: 'На любые цели',
    minRate: 4.0,
    maxAmount: 7000000,
    term: 'до 7 лет',
    features: ['Кэшбэк на покупки', 'Первый месяц 0%', 'Онлайн заявка'],
    logo: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=100&q=80'
  },
  {
    id: 'l3',
    bank: 'СберБанк',
    name: 'Потребительский',
    minRate: 5.2,
    maxAmount: 10000000,
    term: 'до 5 лет',
    features: ['Низкая ставка', 'Для зарплатных клиентов', 'Через Сбер ID'],
    logo: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=100&q=80'
  }
];

export const LoanComparison = () => {
  const [amount, setAmount] = useState([500000]);
  const [term, setTerm] = useState([12]);

  const calculateMonthly = (rate: number, sum: number, months: number) => {
    const monthlyRate = rate / 12 / 100;
    const payment = sum * monthlyRate / (1 - Math.pow(1 + monthlyRate, -months));
    return Math.round(payment);
  };

  return (
    <div className="space-y-8">
      <Card className="border-none bg-muted/30 shadow-none">
        <CardContent className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold uppercase tracking-wider opacity-60">Сумма кредита</label>
                  <span className="text-xl font-black text-primary">{amount[0].toLocaleString()} ₽</span>
                </div>
                <Slider 
                  value={amount} 
                  onValueChange={setAmount} 
                  max={5000000} 
                  step={10000}
                  className="py-4"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold uppercase tracking-wider opacity-60">Срок (месяцев)</label>
                  <span className="text-xl font-black text-primary">{term[0]} мес.</span>
                </div>
                <Slider 
                  value={term} 
                  onValueChange={setTerm} 
                  max={60} 
                  min={3}
                  step={1}
                  className="py-4"
                />
              </div>
            </div>

            <div className="bg-background/50 rounded-2xl p-6 flex flex-col justify-center border border-primary/5">
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground font-medium">Ваш примерный платеж составит</p>
                <h2 className="text-4xl font-black tracking-tighter">
                  от {calculateMonthly(4.5, amount[0], term[0]).toLocaleString()} ₽ <span className="text-lg font-normal text-muted-foreground">/мес.</span>
                </h2>
                <p className="text-xs text-muted-foreground mt-4 italic">
                  * Расчет является предварительным и не является публичной офертой
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="text-xl font-bold flex items-center gap-2 px-1">
          <Zap className="w-5 h-5 text-yellow-500" />
          Подходящие предложения
        </h3>
        <div className="grid grid-cols-1 gap-4">
          {loans.map((loan) => (
            <Card key={loan.id} className="group hover:shadow-xl transition-all border-none bg-muted/20 overflow-hidden">
              <CardContent className="p-0">
                <div className="flex flex-col lg:flex-row items-center p-6 gap-8">
                  <div className="w-20 h-20 rounded-2xl bg-background overflow-hidden flex-shrink-0 border p-2">
                    <img src={loan.logo} alt={loan.bank} className="w-full h-full object-contain" />
                  </div>
                  
                  <div className="flex-1 space-y-2 text-center lg:text-left">
                    <div className="flex flex-wrap justify-center lg:justify-start gap-2 mb-1">
                      <Badge variant="secondary" className="bg-primary/5 text-primary border-none">Банк</Badge>
                      <Badge variant="outline" className="border-primary/10">До {loan.maxAmount / 1000000} млн ₽</Badge>
                    </div>
                    <h4 className="text-xl font-bold">{loan.bank}: {loan.name}</h4>
                    <div className="flex flex-wrap justify-center lg:justify-start gap-4 text-sm text-muted-foreground">
                      {loan.features.map((f, i) => (
                        <span key={i} className="flex items-center gap-1">
                          <Check className="w-3 h-3 text-green-500" /> {f}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-1 gap-4 w-full lg:w-48 text-center lg:border-l lg:pl-8">
                    <div>
                      <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Ставка</p>
                      <p className="text-2xl font-black text-primary">от {loan.minRate}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Платеж</p>
                      <p className="text-xl font-bold text-foreground">
                        {calculateMonthly(loan.minRate, amount[0], term[0]).toLocaleString()} ₽
                      </p>
                    </div>
                  </div>

                  <div className="w-full lg:w-auto">
                    <Button className="w-full lg:w-auto h-12 px-8 shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
                      Оформить
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
