import React, { useEffect, useState } from 'react';
import { blink } from '../../lib/blink';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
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
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Coins, 
  Eye, 
  Loader2, 
  Wand2, 
  Globe, 
  RefreshCcw, 
  Save,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { slugify } from '../../utils/slugify';

interface CryptoNews {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  image_url: string;
  source_url: string;
  category_id?: string;
  views: number;
  status: string;
  is_featured: number;
  meta_title: string;
  meta_description: string;
  created_at: string;
}

interface Category {
  id: string;
  name: string;
}

interface ParsedNews {
  title: string;
  url: string;
  content?: string;
  rewrittenContent?: string;
}

import { dbAdapter } from '../../db';

export const ManageCrypto = () => {
  const { user } = useAuth();
  const [newsItems, setNewsItems] = useState<CryptoNews[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [rewriting, setRewriting] = useState<string | null>(null);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    image_url: '',
    source_url: '',
    category_id: '',
    status: 'published',
    is_featured: false,
    meta_title: '',
    meta_description: ''
  });

  // Parser state
  const [parsedItems, setParsedItems] = useState<ParsedNews[]>([]);
  const [customUrl, setCustomUrl] = useState('');
  const [parsingUrl, setParsingUrl] = useState(false);
  const [parsingCrypto, setParsingCrypto] = useState(false);
  const [isParserEditDialogOpen, setIsParserEditDialogOpen] = useState(false);
  const [parserEditingIndex, setParserEditingIndex] = useState<number | null>(null);
  const [parserEditData, setParserEditData] = useState({
    title: '',
    content: ''
  });

  const handleOpenParserEdit = (index: number) => {
    const item = parsedItems[index];
    setParserEditingIndex(index);
    setParserEditData({
      title: item.title,
      content: item.rewrittenContent || item.content || ''
    });
    setIsParserEditDialogOpen(true);
  };

  const handleSaveParserEdit = () => {
    if (parserEditingIndex === null) return;
    const updated = [...parsedItems];
    updated[parserEditingIndex] = {
      ...updated[parserEditingIndex],
      title: parserEditData.title,
      rewrittenContent: parserEditData.content
    };
    setParsedItems(updated);
    setIsParserEditDialogOpen(false);
    toast.success('Изменения сохранены');
  };

  const handleAiRewriteInEdit = async () => {
    if (!parserEditData.content) {
      toast.error('Нет контента для рерайта');
      return;
    }
    setRewriting('editing');
    try {
      const res = await fetch('/api/news/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: parserEditData.title, content: parserEditData.content.slice(0, 4000) })
      });
      const rewrittenData = await res.json();
      setParserEditData(prev => ({ ...prev, content: rewrittenData.content }));
      toast.success('AI рерайт завершен');
    } catch (error) {
      toast.error('Ошибка AI');
    } finally {
      setRewriting(null);
    }
  };

  const fetchData = async () => {
    try {
      const [newsData, catsData] = await Promise.all([
        (dbAdapter as any).news.list({ 
          where: (n: any, { eq }: any) => eq(n.category_id, 2), // Assuming 2 is crypto
          orderBy: { created_at: 'desc' } 
        }),
        (dbAdapter as any).categories.list({ where: (c: any, { eq }: any) => eq(c.type, 'crypto') })
      ]);
      setNewsItems(newsData as any as CryptoNews[]);
      setCategories(catsData as any as Category[]);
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
    if (!formData.title || !formData.slug || !formData.content) {
      toast.error('Заполните обязательные поля');
      return;
    }

    try {
      const db = (blink as any).db;
      const dataToSave = {
        title: formData.title,
        slug: editingId ? formData.slug : (slugify(formData.title) + '-' + Date.now().toString().slice(-4)),
        content: formData.content,
        excerpt: formData.excerpt || formData.content.slice(0, 200),
        image_url: formData.image_url,
        source_url: formData.source_url,
        category_id: formData.category_id || undefined,
        status: formData.status,
        is_featured: formData.is_featured ? 1 : 0,
        meta_title: formData.meta_title || formData.title,
        meta_description: formData.meta_description || formData.excerpt || formData.content.slice(0, 160),
        user_id: user.id
      };

      if (editingId) {
        await db.crypto_news.update(editingId, dataToSave);
        toast.success('Новость обновлена');
      } else {
        await db.crypto_news.create(dataToSave);
        toast.success('Новость опубликована');
      }
      setIsDialogOpen(false);
      resetForm();
      await fetchData();
    } catch (error: any) {
      toast.error('Ошибка: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: CryptoNews) => {
    setEditingId(item.id);
    setFormData({
      title: item.title,
      slug: item.slug,
      content: item.content,
      excerpt: item.excerpt || '',
      image_url: item.image_url || '',
      source_url: item.source_url || '',
      category_id: item.category_id || '',
      status: item.status,
      is_featured: Number(item.is_featured) === 1,
      meta_title: item.meta_title || '',
      meta_description: item.meta_description || ''
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Удалить эту новость?')) return;
    try {
      await (blink.db as any).crypto_news.delete(id);
      toast.success('Новость удалена');
      fetchData();
    } catch (error) {
      toast.error('Ошибка при удалении');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      toast.loading('Загрузка изображения...', { id: 'upload' });
      // @ts-ignore
      const { url } = await blink.storage.upload(file);
      setFormData(prev => ({ ...prev, image_url: url }));
      toast.success('Изображение загружено', { id: 'upload' });
    } catch (error) {
      toast.error('Ошибка при загрузке', { id: 'upload' });
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ 
      title: '', 
      slug: '', 
      content: '', 
      excerpt: '',
      image_url: '', 
      source_url: '',
      category_id: '', 
      status: 'published',
      is_featured: false,
      meta_title: '',
      meta_description: ''
    });
  };

  const parseFromUrl = async () => {
    if (!customUrl.trim()) return toast.error('Введите URL');
    setParsingUrl(true);
    try {
      const { markdown, metadata } = await (blink.data as any).scrape(customUrl);
      setParsedItems(prev => [{
        title: metadata?.title || 'Без названия',
        url: customUrl,
        content: markdown.slice(0, 5000)
      }, ...prev]);
      setCustomUrl('');
      toast.success('Спарсено');
    } catch (error) {
      toast.error('Ошибка парсинга');
    } finally {
      setParsingUrl(false);
    }
  };

  const parseFromForkLog = async () => {
    setParsingCrypto(true);
    try {
      const { links } = await (blink.data as any).scrape('https://forklog.com/news');
      const items = links
        .filter((l: any) => l.url.includes('/news/') && l.text && l.text.length > 20)
        .slice(0, 5)
        .map((l: any) => ({
          title: l.text,
          url: l.url.startsWith('http') ? l.url : `https://forklog.com${l.url}`,
          content: '' // Content will be fetched during rewrite
        }));
      setParsedItems(prev => [...items, ...prev]);
      toast.success(`Загружено ${items.length} новостей`);
    } catch (error) {
      toast.error('Ошибка парсинга');
    } finally {
      setParsingCrypto(false);
    }
  };

  const rewriteItem = async (index: number) => {
    const item = parsedItems[index];
    setRewriting(item.url);
    try {
      const { markdown } = await (blink.data as any).scrape(item.url);
      const res = await fetch('/api/news/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: item.title, content: markdown.slice(0, 4000) })
      });
      const rewrittenData = await res.json();
      
      const updated = [...parsedItems];
      updated[index] = {
        ...item,
        title: rewrittenData.title || item.title,
        rewrittenContent: rewrittenData.content
      };
      setParsedItems(updated);
      toast.success('Рерайт готов');
    } catch (error) {
      toast.error('Ошибка AI');
    } finally {
      setRewriting(null);
    }
  };

  const saveAsNews = async (index: number) => {
    if (!user) return;
    const item = parsedItems[index];
    if (!item.rewrittenContent) return toast.error('Сначала рерайт');
    try {
      await dbAdapter.news.create({
        title: item.title,
        slug: slugify(item.title) + '-' + Date.now().toString().slice(-4),
        content: item.rewrittenContent,
        excerpt: item.rewrittenContent.slice(0, 200),
        source_url: item.url,
        category_id: 2, // 2 is crypto
        status: 'published',
        image_url: '',
        is_featured: false,
        meta_title: item.title,
        meta_description: item.rewrittenContent.slice(0, 160)
      });
      toast.success('Опубликовано');
      setParsedItems(prev => prev.filter((_, i) => i !== index));
      fetchData();
    } catch (error) {
      toast.error('Ошибка сохранения');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Coins className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold">Крипто-новости</h1>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" />Добавить</Button></DialogTrigger>
          <DialogContent className="sm:max-w-[800px]">
            <DialogHeader><DialogTitle>{editingId ? 'Редактировать' : 'Новая'} новость</DialogTitle></DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Заголовок *</label>
                <Input value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value, slug: editingId ? formData.slug : slugify(e.target.value)})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Slug</label>
                <Input value={formData.slug} onChange={(e) => setFormData({...formData, slug: e.target.value})} />
              </div>
              <div className="col-span-2 space-y-2">
                <label className="text-sm font-medium">Изображение (URL или файл)</label>
                <div className="flex gap-2">
                  <Input 
                    placeholder="https://image.com/crypto.jpg" 
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  />
                  <Input 
                    type="file"
                    className="hidden"
                    id="image-upload"
                    accept="image/*"
                    onChange={handleImageUpload}
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => document.getElementById('image-upload')?.click()}
                  >
                    Загрузить
                  </Button>
                </div>
              </div>
              <div className="col-span-2 space-y-2">
                <label className="text-sm font-medium">Контент *</label>
                <Textarea className="min-h-[200px]" value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} />
              </div>
            </div>
            <DialogFooter><Button onClick={handleSubmit}>Сохранить</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="list">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="list">Список</TabsTrigger>
          <TabsTrigger value="parser">Парсер</TabsTrigger>
        </TabsList>
        <TabsContent value="list" className="mt-6">
          <div className="border rounded-xl overflow-hidden">
            <Table>
              <TableHeader><TableRow><TableHead>Заголовок</TableHead><TableHead>Дата</TableHead><TableHead className="text-right">Действия</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading ? <TableRow><TableCell colSpan={3} className="text-center py-8">Загрузка...</TableCell></TableRow> : 
                  newsItems.map(item => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.title}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Pencil className="w-4 h-4 text-primary" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                }
              </TableBody>
            </Table>
          </div>
        </TabsContent>
        <TabsContent value="parser" className="mt-6 space-y-6">
          <Card><CardContent className="pt-6 space-y-4">
            <div className="flex gap-2"><Input placeholder="URL..." value={customUrl} onChange={e => setCustomUrl(e.target.value)} /><Button onClick={parseFromUrl} disabled={parsingUrl}>Спарсить</Button></div>
            <Button variant="outline" className="w-full" onClick={parseFromForkLog} disabled={parsingCrypto}>Загрузить с ForkLog</Button>
          </CardContent></Card>
          {parsedItems.map((item, i) => (
            <Card key={i}><CardContent className="p-4 space-y-4">
              <h3 className="font-bold">{item.title}</h3>
              {item.rewrittenContent && <div className="text-sm text-muted-foreground bg-muted p-3 rounded">{item.rewrittenContent}</div>}
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1 gap-2" 
                  onClick={() => handleOpenParserEdit(i)}
                >
                  <Pencil className="w-4 h-4" />
                  Редактировать
                </Button>
                <Button variant="secondary" className="flex-1" onClick={() => rewriteItem(i)} disabled={rewriting === item.url}>AI Рерайт</Button>
                <Button className="flex-1" onClick={() => saveAsNews(i)} disabled={!item.rewrittenContent}>Опубликовать</Button>
              </div>
            </CardContent></Card>
          ))}
        </TabsContent>
      </Tabs>

      <Dialog open={isParserEditDialogOpen} onOpenChange={setIsParserEditDialogOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Редактирование спарсенной новости</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Заголовок</label>
              <Input 
                value={parserEditData.title} 
                onChange={(e) => setParserEditData({...parserEditData, title: e.target.value})} 
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Контент</label>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="gap-1 text-primary"
                  onClick={handleAiRewriteInEdit}
                  disabled={!!rewriting}
                >
                  {rewriting === 'editing' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  AI Улучшить
                </Button>
              </div>
              <Textarea 
                className="min-h-[400px]" 
                value={parserEditData.content} 
                onChange={(e) => setParserEditData({...parserEditData, content: e.target.value})} 
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsParserEditDialogOpen(false)}>Отмена</Button>
            <Button onClick={handleSaveParserEdit}>Сохранить изменения</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
