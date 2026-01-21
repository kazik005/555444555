import React, { useEffect, useState } from 'react';
import { dbAdapter } from '../../db';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../../components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '../../components/ui/dialog';
import { Ticket, Plus, Pencil, Trash2, Download, Search, Link as LinkIcon, Edit3 } from 'lucide-react';
import { Textarea } from '../../components/ui/textarea';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';

interface PromoCode {
  id: string;
  store_name: string;
  code: string;
  discount: string;
  description: string;
  expiry_date: string;
  link: string;
}

export const ManagePromoCodes = () => {
  const { user } = useAuth();
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    store_name: '',
    code: '',
    discount: '',
    description: '',
    expiry_date: '',
    link: ''
  });
  const [isParsing, setIsParsing] = useState(false);
  const [sources, setSources] = useState<string[]>(['https://export.admitad.com/ru/webmaster/websites/1612687/coupons/export/?code=63b9be9a99&user=Kazik05&region=00&format=xml&v=1']);
  const [newSource, setNewSource] = useState('');

  const fetchData = async () => {
    try {
      const data = await dbAdapter.promoCodes.list();
      setPromos(data as any as PromoCode[]);
    } catch (error) {
      console.error('Failed to fetch:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async () => {
    if (!user) return;
    try {
      const dataToSave = {
        storeName: formData.store_name,
        code: formData.code,
        discount: formData.discount,
        description: formData.description,
        expiryDate: formData.expiry_date,
        link: formData.link
      };
      
      if (editingId) {
        await dbAdapter.promoCodes.update(Number(editingId), dataToSave);
        toast.success('Обновлено');
      } else {
        await dbAdapter.promoCodes.create(dataToSave);
        toast.success('Создано');
      }
      setIsDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error('Ошибка');
    }
  };

  const handleParse = async () => {
    setIsParsing(true);
    let totalImported = 0;

    try {
      for (const url of sources) {
        try {
          const response = await fetch(url);
          const text = await response.text();
          const parser = new DOMParser();
          const doc = parser.parseFromString(text, "text/xml");
          
          let items: any[] = [];
          
          // Проверка на RSS
          const rssItems = doc.getElementsByTagName("item");
          if (rssItems.length > 0) {
            items = Array.from(rssItems).map(item => ({
              storeName: item.getElementsByTagName("title")[0]?.textContent?.split(':')[0] || 'RSS Источник',
              code: 'RSS_PROMO',
              discount: 'Акция',
              description: item.getElementsByTagName("description")[0]?.textContent?.replace(/<[^>]*>?/gm, '').substring(0, 150) || '',
              expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              link: item.getElementsByTagName("link")[0]?.textContent || ''
            }));
          } else {
            // Парсинг Admitad XML
            const offers = doc.getElementsByTagName("offer");
            items = Array.from(offers).map((offer: any) => ({
              storeName: offer.getElementsByTagName("name")[0]?.textContent || 'Партнер',
              code: offer.getElementsByTagName("promocode")[0]?.textContent || offer.getElementsByTagName("coupon_code")[0]?.textContent || 'АКЦИЯ',
              discount: offer.getElementsByTagName("discount")[0]?.textContent || 'Выгода',
              description: offer.getElementsByTagName("description")[0]?.textContent?.replace(/<[^>]*>?/gm, '').substring(0, 150) || '',
              expiryDate: (offer.getElementsByTagName("end_date")[0]?.textContent || '2026-12-31').split(' ')[0],
              link: offer.getElementsByTagName("url")[0]?.textContent || ''
            }));
          }

          for (const p of items.slice(0, 20)) {
            await dbAdapter.promoCodes.create(p);
            totalImported++;
          }
        } catch (e) {
          console.error(`Error parsing ${url}:`, e);
        }
      }
      
      localStorage.setItem('last_xml_sync', Date.now().toString());
      toast.success(`Успешно импортировано ${totalImported} промокодов!`);
      fetchData();
    } catch (error) {
      console.error('Multi-parse error:', error);
      toast.error('Ошибка при синхронизации источников.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Удалить?')) return;
    try {
      await dbAdapter.promoCodes.delete(Number(id));
      toast.success('Удалено');
      fetchData();
    } catch (error) {
      toast.error('Ошибка');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ store_name: '', code: '', discount: '', description: '', expiry_date: '', link: '' });
  };

  const addSource = () => {
    if (!newSource.trim()) return;
    if (sources.includes(newSource)) return;
    setSources([...sources, newSource]);
    setNewSource('');
  };

  const removeSource = (url: string) => {
    setSources(sources.filter(s => s !== url));
  };

  const handleEdit = (p: PromoCode) => {
    setEditingId(p.id);
    setFormData({
      store_name: p.store_name,
      code: p.code,
      discount: p.discount,
      description: p.description,
      expiry_date: p.expiry_date,
      link: p.link
    });
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Добавить
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? 'Редактировать' : 'Добавить'} промокод</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <Input placeholder="Магазин" value={formData.store_name} onChange={e => setFormData({...formData, store_name: e.target.value})} />
                <Input placeholder="Код" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} />
                <Input placeholder="Скидка" value={formData.discount} onChange={e => setFormData({...formData, discount: e.target.value})} />
                <Input placeholder="Дата истечения" type="date" value={formData.expiry_date} onChange={e => setFormData({...formData, expiry_date: e.target.value})} />
                <Input placeholder="Ссылка" value={formData.link} onChange={e => setFormData({...formData, link: e.target.value})} />
                <Textarea placeholder="Описание" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
              <DialogFooter>
                <Button onClick={handleSubmit}>Сохранить</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        
      <div className="bg-muted/10 p-6 rounded-2xl border space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Источники парсинга (XML/RSS)</h2>
        <div className="flex gap-2">
          <Input 
            placeholder="Вставьте ссылку на XML или RSS фид..." 
            value={newSource} 
            onChange={e => setNewSource(e.target.value)}
            className="flex-1"
          />
          <Button onClick={addSource} variant="secondary">Добавить</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {sources.map(url => (
            <Badge key={url} variant="outline" className="pl-3 pr-1 py-1 gap-2 border-primary/20 bg-primary/5">
              <span className="max-w-[200px] truncate text-xs">{url}</span>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-4 w-4 rounded-full hover:bg-destructive hover:text-white"
                onClick={() => removeSource(url)}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </Badge>
          ))}
        </div>
        <div className="pt-2 border-t flex justify-between items-center">
          <p className="text-[10px] text-muted-foreground italic">Авто-обновление происходит раз в час при входе в админку</p>
          <Button size="sm" onClick={handleParse} disabled={isParsing} className="gap-2">
            <Download className="w-4 h-4" />
            {isParsing ? 'Синхронизация всех источников...' : 'Синхронизировать сейчас'}
          </Button>
        </div>
      </div>
      </div>

      <div className="bg-muted/10 rounded-2xl border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Магазин</TableHead>
              <TableHead>Код</TableHead>
              <TableHead>Скидка</TableHead>
              <TableHead>Срок</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8">Загрузка...</TableCell></TableRow>
            ) : promos.length > 0 ? (
              promos.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.store_name}</TableCell>
                  <TableCell><code>{p.code}</code></TableCell>
                  <TableCell className="text-green-600 font-bold">{p.discount}</TableCell>
                  <TableCell>{p.expiry_date}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(p)}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground italic">Промокодов не найдено</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
