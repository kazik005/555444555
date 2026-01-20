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
  const [admitadXmlUrl, setAdmitadXmlUrl] = useState('https://export.admitad.com/ru/webmaster/websites/1612687/coupons/export/?code=63b9be9a99&user=Kazik05&region=00&format=xml&v=1');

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
    setIsParsing(true);
    try {
      // Используем прокси или прямой запрос через fetch для XML
      const response = await fetch(admitadXmlUrl);
      const xmlText = await response.text();
      
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlText, "text/xml");
      const offers = xmlDoc.getElementsByTagName("offer");
      
      const items = Array.from(offers).slice(0, 50).map((offer: any) => {
        const code = offer.getElementsByTagName("promocode")[0]?.textContent || offer.getElementsByTagName("coupon_code")[0]?.textContent || 'АКЦИЯ';
        const store = offer.getElementsByTagName("name")[0]?.textContent || 'Партнер';
        const discount = offer.getElementsByTagName("discount")[0]?.textContent || 'Выгода';
        const desc = offer.getElementsByTagName("description")[0]?.textContent || 'Специальное предложение';
        const link = offer.getElementsByTagName("url")[0]?.textContent || '';
        const expiry = offer.getElementsByTagName("end_date")[0]?.textContent || '2026-12-31';

        return {
          store_name: store,
          code: code,
          discount: discount.includes('%') || discount.includes('₽') ? discount : 'Скидка',
          description: desc.replace(/<[^>]*>?/gm, '').substring(0, 150),
          expiry_date: expiry.split(' ')[0],
          link: link
        };
      });

      if (items.length === 0) throw new Error('No items found in XML');

      const db = blink.db as any;
      // Очищаем старые или просто добавляем новые
      for (const p of items) {
        await db.promoCodes.create({ ...p, user_id: user?.id || 'system' });
      }
      
      localStorage.setItem('last_xml_sync', Date.now().toString());
      toast.success(`Успешно импортировано ${items.length} промокодов из XML!`);
      fetchData();
    } catch (error) {
      console.error('XML Parse error:', error);
      toast.error('Ошибка парсинга XML. Проверьте ссылку или настройки CORS.');
    } finally {
      setIsParsing(false);
    }
  };

  useEffect(() => {
    const lastSync = localStorage.getItem('last_xml_sync');
    const oneHour = 60 * 60 * 1000;
    
    if (!lastSync || (Date.now() - parseInt(lastSync)) > oneHour) {
      handleParse();
    }
  }, []);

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
            <label className="text-[10px] font-bold uppercase text-muted-foreground px-1">Admitad XML Feed URL</label>
            <Input 
              placeholder="Ссылка на XML..." 
              value={admitadXmlUrl} 
              onChange={e => setAdmitadXmlUrl(e.target.value)}
              className="w-64 h-10 text-xs"
            />
          </div>
          
          <Button variant="outline" className="gap-2 h-10" onClick={handleParse} disabled={isParsing}>
            <Download className="w-4 h-4" />
            {isParsing ? 'Синхронизация...' : 'Обновить из XML'}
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
