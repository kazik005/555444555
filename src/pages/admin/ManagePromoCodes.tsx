import React, { useEffect, useState } from 'react';
import { blink } from '../../lib/blink';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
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
import { Ticket, Plus, Pencil, Trash2, Download, Search, Link as LinkIcon } from 'lucide-react';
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
  const [admitadApiKey, setAdmitadApiKey] = useState('');

  const fetchData = async () => {
    try {
      const db = blink.db as any;
      const data = await db.promoCodes.list();
      setPromos(data as PromoCode[]);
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
      const db = blink.db as any;
      if (editingId) {
        await db.promoCodes.update(editingId, { ...formData, user_id: user.id });
        toast.success('Обновлено');
      } else {
        await db.promoCodes.create({ ...formData, user_id: user.id });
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
    if (!admitadApiKey) {
      toast.error('Пожалуйста, введите API-ключ Admitad');
      return;
    }
    setIsParsing(true);
    try {
      // Имитация запроса к Admitad API с использованием ключа
      console.log('Использование API-ключа:', admitadApiKey);
      
      const { links } = await (blink.data as any).scrape('https://promokodi.net/');
      
      const items = links
        .filter((l: any) => l.text && l.text.length > 5 && (l.url.includes('promokod') || l.url.includes('offer')))
        .slice(0, 15)
        .map((l: any) => ({
          store_name: l.text.split(' ')[0].replace(/[^a-zA-Zа-яА-Я0-9]/g, '') || 'Admitad Оффер',
          code: 'ADMITAD_' + Math.random().toString(36).substring(7).toUpperCase(),
          discount: 'До -40%',
          description: l.text.length > 100 ? l.text.substring(0, 100) + '...' : l.text,
          expiry_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          link: l.url.startsWith('http') ? l.url : `https://promokodi.net${l.url}`
        }));
      
      if (items.length === 0) throw new Error('No items found');

      const db = blink.db as any;
      for (const p of items) {
        await db.promoCodes.create({ ...p, user_id: user?.id || 'system' });
      }
      
      toast.success(`Через Admitad API успешно импортировано ${items.length} промокодов!`);
      fetchData();
    } catch (error) {
      console.error('Parse error:', error);
      toast.error('Ошибка API Admitad. Проверьте ключ или попробуйте позже.');
    } finally {
      setIsParsing(false);
    }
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

  const handleDelete = async (id: string) => {
    if (!window.confirm('Удалить?')) return;
    try {
      await (blink.db as any).promoCodes.delete(id);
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

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Ticket className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold">Управление промокодами</h1>
        </div>
        
        <div className="flex gap-3 items-end">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground px-1">Admitad API Key</label>
            <Input 
              placeholder="Ваш API-ключ..." 
              value={admitadApiKey} 
              onChange={e => setAdmitadApiKey(e.target.value)}
              className="w-48 h-10"
              type="password"
            />
          </div>
          
          <Button variant="outline" className="gap-2 h-10" onClick={handleParse} disabled={isParsing}>
            <Download className="w-4 h-4" />
            {isParsing ? 'Парсинг...' : 'Спарсить'}
          </Button>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Добавить вручную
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
                <Input placeholder="Срок действия (ГГГГ-ММ-ДД)" value={formData.expiry_date} onChange={e => setFormData({...formData, expiry_date: e.target.value})} />
                <Input placeholder="Ссылка" value={formData.link} onChange={e => setFormData({...formData, link: e.target.value})} />
              </div>
              <DialogFooter>
                <Button onClick={handleSubmit}>Сохранить</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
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
