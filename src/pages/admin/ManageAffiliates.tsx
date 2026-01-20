import React, { useEffect, useState } from 'react';
import { dbAdapter } from '../../db';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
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
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Link as LinkIcon, 
  Wand2, 
  Save, 
  ExternalLink,
  Image as ImageIcon
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { slugify } from '../../utils/slugify';

interface Affiliate {
  id: string;
  title: string;
  slug: string;
  description: string;
  image_url: string;
  external_url: string;
  conditions: string;
  payout: string;
  status: string;
}

export const ManageAffiliates = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<Affiliate[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    image_url: '',
    external_url: '',
    conditions: '',
    payout: '',
    status: 'active'
  });

  // Parser state
  const [customUrl, setCustomUrl] = useState('');
  const [parsing, setParsing] = useState(false);
  const [rewriting, setRewriting] = useState(false);

  const fetchData = async () => {
    try {
      const data = await dbAdapter.affiliates.list();
      setItems(data as any as Affiliate[]);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async () => {
    if (!user || !formData.title || !formData.external_url) {
      toast.error('Заполните обязательные поля');
      return;
    }

    try {
      setLoading(true);
      const dataToSave = {
        title: formData.title,
        slug: formData.slug || slugify(formData.title),
        description: formData.description,
        imageUrl: formData.image_url,
        externalUrl: formData.external_url,
        conditions: formData.conditions,
        payout: formData.payout,
        status: formData.status
      };

      if (editingId) {
        await dbAdapter.affiliates.update(Number(editingId), dataToSave);
        toast.success('Обновлено');
      } else {
        await dbAdapter.affiliates.create(dataToSave);
        toast.success('Создано');
      }
      setIsDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error: any) {
      toast.error('Ошибка: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      title: '',
      slug: '',
      description: '',
      image_url: '',
      external_url: '',
      conditions: '',
      payout: '',
      status: 'active'
    });
  };

  const handleEdit = (item: Affiliate) => {
    setEditingId(item.id);
    setFormData({
      title: item.title,
      slug: item.slug,
      description: item.description || '',
      image_url: item.image_url || '',
      external_url: item.external_url,
      conditions: item.conditions || '',
      payout: item.payout || '',
      status: item.status || 'active'
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Удалить?')) return;
    try {
      await (blink.db as any).affiliates.delete(id);
      toast.success('Удалено');
      fetchData();
    } catch (error) {
      toast.error('Ошибка');
    }
  };

  const parseUrl = async () => {
    if (!customUrl) return toast.error('Введите URL');
    setParsing(true);
    try {
      const { metadata, markdown } = await (blink.data as any).scrape(customUrl);
      setFormData(prev => ({
        ...prev,
        title: metadata?.title || prev.title,
        description: markdown?.slice(0, 1000) || prev.description,
        external_url: customUrl
      }));
      toast.success('Данные получены');
    } catch (error) {
      toast.error('Ошибка парсинга');
    } finally {
      setParsing(false);
    }
  };

  const rewriteContent = async () => {
    if (!formData.description) return toast.error('Нет текста для рерайта');
    setRewriting(true);
    try {
      const { text } = await (blink.ai as any).generateText({
        messages: [
          { role: 'system', content: 'Ты профессиональный копирайтер. Перепиши описание партнерской программы на русском языке, сделав его привлекательным и уникальным. Сохрани ключевые условия.' },
          { role: 'user', content: formData.description }
        ]
      });
      setFormData(prev => ({ ...prev, description: text }));
      toast.success('Рерайт готов');
    } catch (error) {
      toast.error('Ошибка AI');
    } finally {
      setRewriting(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      toast.loading('Загрузка...', { id: 'up' });
      const { url } = await blink.storage.upload(file);
      setFormData(prev => ({ ...prev, image_url: url }));
      toast.success('Загружено', { id: 'up' });
    } catch (error) {
      toast.error('Ошибка', { id: 'up' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <LinkIcon className="text-primary" /> Партнерские программы
        </h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild><Button onClick={resetForm}><Plus className="w-4 h-4 mr-2" /> Добавить</Button></DialogTrigger>
          <DialogContent className="sm:max-w-[700px]">
            <DialogHeader><DialogTitle>{editingId ? 'Редактировать' : 'Новая'} программа</DialogTitle></DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="col-span-2 flex gap-2">
                <Input placeholder="URL для парсинга..." value={customUrl} onChange={e => setCustomUrl(e.target.value)} />
                <Button variant="outline" onClick={parseUrl} disabled={parsing}>{parsing ? 'Парсинг...' : 'Спарсить'}</Button>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Название *</label>
                <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Slug</label>
                <Input value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Выплата</label>
                <Input placeholder="Напр: 500 руб / 10%" value={formData.payout} onChange={e => setFormData({...formData, payout: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Ссылка *</label>
                <Input value={formData.external_url} onChange={e => setFormData({...formData, external_url: e.target.value})} />
              </div>
              <div className="col-span-2 space-y-2">
                <label className="text-sm font-medium">Изображение</label>
                <div className="flex gap-2">
                  <Input value={formData.image_url} onChange={e => setFormData({...formData, image_url: e.target.value})} placeholder="URL..." />
                  <Input type="file" className="hidden" id="aff-img" onChange={handleImageUpload} />
                  <Button variant="outline" onClick={() => document.getElementById('aff-img')?.click()}><ImageIcon className="w-4 h-4" /></Button>
                </div>
              </div>
              <div className="col-span-2 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium">Описание</label>
                  <Button variant="ghost" size="sm" onClick={rewriteContent} disabled={rewriting} className="text-xs h-7">
                    <Wand2 className="w-3 h-3 mr-1" /> AI Рерайт
                  </Button>
                </div>
                <Textarea className="min-h-[120px]" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Отмена</Button>
              <Button onClick={handleSave}>Сохранить</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-xl overflow-hidden">
        <Table>
          <TableHeader><TableRow><TableHead>Программа</TableHead><TableHead>Выплата</TableHead><TableHead className="text-right">Действия</TableHead></TableRow></TableHeader>
          <TableBody>
            {loading ? <TableRow><TableCell colSpan={3} className="text-center">Загрузка...</TableCell></TableRow> : 
              items.map(item => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.title}</TableCell>
                  <TableCell>{item.payout}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Pencil className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                  </TableCell>
                </TableRow>
              ))
            }
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
