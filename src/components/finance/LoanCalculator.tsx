import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Slider } from '../ui/slider';
import { Calculator, Info } from 'lucide-react';

export const LoanCalculator = () => {
  const [amount, setAmount] = useState(500000);
  const [rate, setRate] = useState(15);
  const [term, setTerm] = useState(36);
  const [monthlyPayment, setMonthlyPayment] = useState(0);
  const [totalPayment, setTotalPayment] = useState(0);
  const [overpayment, setOverpayment] = useState(0);

  useEffect(() => {
    const monthlyRate = rate / 12 / 100;
    const payment = amount * (monthlyRate + (monthlyRate / (Math.pow(1 + monthlyRate, term) - 1)));
    const total = payment * term;
    
    setMonthlyPayment(Math.round(payment));
    setTotalPayment(Math.round(total));
    setOverpayment(Math.round(total - amount));
  }, [amount, rate, term]);

  return (
    <Card className="border-none shadow-xl bg-background">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" />
          Кредитный калькулятор
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">Сумма кредита</label>
              <span className="text-lg font-bold text-primary">{amount.toLocaleString()} ₽</span>
            </div>
            <Slider 
              value={[amount]} 
              min={10000} 
              max={5000000} 
              step={10000} 
              onValueChange={(val) => setAmount(val[0])} 
            />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">Процентная ставка (%)</label>
              <span className="text-lg font-bold text-primary">{rate} %</span>
            </div>
            <Slider 
              value={[rate]} 
              min={1} 
              max={50} 
              step={0.1} 
              onValueChange={(val) => setRate(val[0])} 
            />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">Срок (месяцев)</label>
              <span className="text-lg font-bold text-primary">{term} мес.</span>
            </div>
            <Slider 
              value={[term]} 
              min={3} 
              max={120} 
              step={1} 
              onValueChange={(val) => setTerm(val[0])} 
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t">
          <div className="p-4 rounded-xl bg-muted/30 text-center">
            <p className="text-xs text-muted-foreground uppercase mb-1">Ежемесячно</p>
            <p className="text-xl font-bold text-primary">{monthlyPayment.toLocaleString()} ₽</p>
          </div>
          <div className="p-4 rounded-xl bg-muted/30 text-center">
            <p className="text-xs text-muted-foreground uppercase mb-1">Всего выплат</p>
            <p className="text-xl font-bold">{totalPayment.toLocaleString()} ₽</p>
          </div>
          <div className="p-4 rounded-xl bg-primary/10 text-center">
            <p className="text-xs text-primary/70 uppercase mb-1">Переплата</p>
            <p className="text-xl font-bold text-primary">{overpayment.toLocaleString()} ₽</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
