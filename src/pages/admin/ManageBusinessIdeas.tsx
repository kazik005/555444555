import React, { useState, useEffect } from 'react';
import { dbAdapter } from '../../db';
import { blink } from '../../lib/blink';
import { slugify } from '../../utils/slugify';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Lightbulb, Plus, Pencil, Trash2, Globe, Wand2, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '../../components/ui/dialog';
import { Textarea } from '../../components/ui/textarea';

export const ManageBusinessIdeas = () => {
  const [ideas, setIdeas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ title: '', content: '', investment_amount: '', profitability: '', image_url: '' });
  
  const [isParserOpen, setIsParserOpen] = useState(false);
  const [parsedItems, setParsedItems] = useState<any[]>([]);
  const [customUrl, setCustomUrl] = useState('');
  const [parsing, setParsing] = useState(false);

  const fetchData = async () => {
    try {
      const data = await (dbAdapter as any).businessIdeas.list();
      setIdeas(data);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async () => {
    try {
      const data = { 
        ...formData, 
        slug: editingId ? undefined : slugify(formData.title) + '-' + Date.now().toString().slice(-4),
        investmentAmount: formData.investment_amount,
        profitability: formData.profitability,
        imageUrl: formData.image_url
      };
      if (editingId) await (dbAdapter as any).businessIdeas.update(Number(editingId), data);
      else await (dbAdapter as any).businessIdeas.create(data);
      setIsDialogOpen(false);
      fetchData();
      toast.success('Сохранено');
    } catch (e) { toast.error('Ошибка'); }
  };

  const parseFromUrl = async () => {
    setParsing(true);
    try {
      const { markdown, metadata } = await (blink.data as any).scrape(customUrl);
      const { text } = await (blink.ai as any).generateText({
        messages: [{ role: 'system', content: 'Extract business idea title, investment amount, and profitability from this text. Return JSON.' }, { role: 'user', content: markdown }]
      });
      setParsedItems([{ title: metadata.title, content: markdown, aiInfo: text, url: customUrl }, ...parsedItems]);
      toast.success('Спарсено');
    } catch (e) { toast.error('Ошибка'); } finally { setParsing(false); }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Lightbulb className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold">Бизнес идеи</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsParserOpen(!isParserOpen)}>{isParserOpen ? 'Список' : 'Парсер'}</Button>
          <Button onClick={() => { setEditingId(null); setIsDialogOpen(true); }}>Добавить</Button>
        </div>
      </div>

      {isParserOpen ? (
        <Card><CardContent className="pt-6"><div className="flex gap-2"><Input placeholder="URL..." value={customUrl} onChange={e => setCustomUrl(e.target.value)} /><Button onClick={parseFromUrl} disabled={parsing}>Спарсить</Button></div></CardContent></Card>
      ) : (
        <Table>
          <TableHeader><TableRow><TableHead>Название</TableHead><TableHead>Инвестиции</TableHead><TableHead>Действия</TableHead></TableRow></TableHeader>
          <TableBody>
            {ideas.map(idea => (
              <TableRow key={idea.id}>
                <TableCell>{idea.title}</TableCell>
                <TableCell>{idea.investmentAmount}</TableCell>
                <TableCell><Button variant="ghost" onClick={() => { setEditingId(idea.id); setFormData(idea); setIsDialogOpen(true); }}><Pencil className="w-4 h-4" /></Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Идея бизнеса</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <Input placeholder="Название" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
            <Input placeholder="Инвестиции" value={formData.investment_amount} onChange={e => setFormData({...formData, investment_amount: e.target.value})} />
            <Input placeholder="Доходность" value={formData.profitability} onChange={e => setFormData({...formData, profitability: e.target.value})} />
            <Textarea placeholder="Описание" value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} className="h-40" />
          </div>
          <DialogFooter><Button onClick={handleSubmit}>Сохранить</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
