import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { X, Check, Star } from 'lucide-react';

interface Offer {
  id: string;
  title: string;
  description: string;
  image_url: string;
  rating: number;
  [key: string]: any;
}

interface ComparisonTableProps {
  offers: Offer[];
  onRemove: (id: string) => void;
  onClose: () => void;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({ offers, onRemove, onClose }) => {
  if (offers.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-sm p-4 md:p-10 overflow-y-auto">
      <div className="container mx-auto">
        <Card className="border-none shadow-2xl">
          <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/30">
            <CardTitle className="text-2xl font-bold">Сравнение предложений</CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
              <X className="w-6 h-6" />
            </Button>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-b">
                  <TableHead className="w-[200px] bg-muted/10">Характеристика</TableHead>
                  {offers.map(offer => (
                    <TableHead key={offer.id} className="min-w-[250px] p-6 text-center">
                      <div className="relative inline-block mb-4">
                        <img 
                          src={offer.image_url || 'https://via.placeholder.com/100'} 
                          alt={offer.title}
                          className="w-20 h-20 object-contain mx-auto rounded-lg bg-white p-2 shadow-sm"
                        />
                        <Button 
                          variant="destructive" 
                          size="icon" 
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                          onClick={() => onRemove(offer.id)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                      <h3 className="font-bold text-lg mb-2">{offer.title}</h3>
                      <div className="flex items-center justify-center gap-1 mb-4">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="font-bold">{offer.rating || 5.0}</span>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium bg-muted/10">Описание</TableCell>
                  {offers.map(offer => (
                    <TableCell key={offer.id} className="text-sm text-muted-foreground align-top p-6">
                      {offer.description}
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium bg-muted/10">Одобрение</TableCell>
                  {offers.map(offer => (
                    <TableCell key={offer.id} className="text-center p-6">
                      <Badge className="bg-green-500/10 text-green-600 border-none">Высокое</Badge>
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium bg-muted/10">Онлайн-заявка</TableCell>
                  {offers.map(offer => (
                    <TableCell key={offer.id} className="text-center p-6">
                      <Check className="w-6 h-6 text-green-500 mx-auto" />
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow className="hover:bg-transparent">
                  <TableCell className="bg-muted/10"></TableCell>
                  {offers.map(offer => (
                    <TableCell key={offer.id} className="p-6 text-center">
                      <a href={offer.external_url} target="_blank" rel="noopener noreferrer">
                        <Button className="w-full">Оформить</Button>
                      </a>
                    </TableCell>
                  ))}
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
