import React, { useEffect, useState } from 'react';
import { dbAdapter } from '../../db';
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
  Newspaper, 
  Eye, 
  Loader2, 
  Wand2, 
  Globe, 
  Link2, 
  RefreshCcw, 
  Save,
  ExternalLink,
  Star,
  Coins,
  Sparkles
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Switch } from '../../components/ui/switch';
import { slugify } from '../../utils/slugify';

interface News {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  image_url: string;
  source_url: string;
  category_id: string;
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

export const ManageNews = () => {
  const { user } = useAuth();
  const [news, setNews] = useState<News[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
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
  const [parsingBanki, setParsingBanki] = useState(false);
  const [rewriting, setRewriting] = useState<string | null>(null);
  const [selectedParserCategory, setSelectedParserCategory] = useState('');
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
      const { text } = await (blink.ai as any).generateText({
        messages: [
          { role: 'system', content: 'Ты профессиональный финансовый редактор. Твоя задача - переписать новость уникально, сохранив все факты. Отвечай на русском языке.' },
          { role: 'user', content: `Перепиши следующую новость:\n\n${parserEditData.content.slice(0, 4000)}` }
        ],
      });
      setParserEditData(prev => ({ ...prev, content: text }));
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
        (dbAdapter as any).news.list({ orderBy: { created_at: 'desc' } }),
        (dbAdapter as any).categories.list({ where: (c: any, { eq }: any) => eq(c.type, 'news') })
      ]);
      setNews(newsData as any as News[]);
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
    if (!formData.title || !formData.slug || !formData.category_id || !formData.content) {
      toast.error('Заполните обязательные поля');
      return;
    }

    try {
      setLoading(true);
      const dataToSave: any = {
        title: formData.title,
        slug: formData.slug,
        content: formData.content,
        excerpt: formData.excerpt || formData.content.slice(0, 200),
        image_url: formData.image_url || null,
        source_url: formData.source_url || null,
        category_id: formData.category_id ? Number(formData.category_id) : null,
        status: formData.status || 'published',
        is_featured: formData.is_featured === true || Number(formData.is_featured) === 1,
        meta_title: formData.meta_title || formData.title,
        meta_description: formData.meta_description || formData.excerpt || formData.content.slice(0, 160),
      };

      console.log('Sending to dbAdapter:', dataToSave);

      if (editingId) {
        await (dbAdapter as any).news.update(Number(editingId), dataToSave);
        toast.success('Новость обновлена');
      } else {
        await (dbAdapter as any).news.create(dataToSave);
        toast.success('Новость создана');
      }
      setIsDialogOpen(false);
      resetForm();
      await fetchData();
    } catch (error: any) {
      console.error('Save error:', error);
      toast.error('Ошибка: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: News) => {
    setEditingId(item.id);
    setFormData({
      title: item.title,
      slug: item.slug,
      content: item.content,
      excerpt: item.excerpt || '',
      image_url: item.image_url || '',
      source_url: item.source_url || '',
      category_id: item.category_id,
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
      await (dbAdapter as any).news.delete(Number(id));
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
      const { url } = await (blink.storage as any).upload(file);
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
    if (!customUrl.trim()) {
      toast.error('Введите URL');
      return;
    }

    setParsingUrl(true);
    try {
      const { markdown, metadata } = await (blink.data as any).scrape(customUrl);
      
      const newItem: ParsedNews = {
        title: metadata?.title || 'Без названия',
        url: customUrl,
        content: markdown || ''
      };

      setParsedItems(prev => [newItem, ...prev]);
      setCustomUrl('');
      toast.success('Страница спарсена');
    } catch (error) {
      toast.error('Ошибка парсинга');
    } finally {
      setParsingUrl(false);
    }
  };

  const rewriteItem = async (index: number) => {
    const item = parsedItems[index];
    setRewriting(item.url);
    try {
      const { markdown } = await (blink.data as any).scrape(item.url);
      
      const { text } = await (blink.ai as any).generateText({
        messages: [
          { role: 'system', content: 'Ты профессиональный финансовый редактор. Твоя задача - переписать новость уникально, сохранив все факты. Отвечай на русском языке.' },
          { role: 'user', content: `Перепиши следующую новость:\n\n${markdown.slice(0, 4000)}` }
        ],
      });

      const lines = text.split('\n');
      const newTitle = lines[0].replace(/^#+\s*/, '').replace(/\*+/g, '').trim();
      const newContent = lines.slice(1).join('\n').trim();

      const updated = [...parsedItems];
      updated[index] = {
        ...item,
        title: newTitle || item.title,
        rewrittenContent: newContent
      };
      setParsedItems(updated);
      toast.success('Текст уникализирован');
    } catch (error) {
      toast.error('Ошибка AI');
    } finally {
      setRewriting(null);
    }
  };

  const saveAsNews = async (index: number) => {
    if (!user || !selectedParserCategory) {
      toast.error('Выберите категорию');
      return;
    }

    const item = parsedItems[index];
    if (!item.rewrittenContent) {
      toast.error('Сначала выполните рерайт');
      return;
    }

    try {
      const slug = slugify(item.title) + '-' + Date.now().toString().slice(-4);
      await (dbAdapter as any).news.create({
        title: item.title,
        slug,
        content: item.rewrittenContent,
        excerpt: item.rewrittenContent.slice(0, 200),
        source_url: item.url,
        category_id: Number(selectedParserCategory),
        status: 'published',
        image_url: '',
        is_featured: false,
        meta_title: item.title,
        meta_description: item.rewrittenContent.slice(0, 160)
      });

      toast.success('Новость опубликована');
      setParsedItems(parsedItems.filter((_, i) => i !== index));
      fetchData();
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Ошибка сохранения');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Newspaper className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold">Управление новостями</h1>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Добавить новость
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Редактировать' : 'Создать'} новость</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Заголовок *</label>
                <Input 
                  placeholder="Заголовок новости" 
                  value={formData.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setFormData({ 
                      ...formData, 
                      title,
                      slug: editingId ? formData.slug : slugify(title)
                    });
                  }}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Slug (URL)</label>
                <Input 
                  placeholder="news-slug" 
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Категория *</label>
                <Select 
                  value={formData.category_id} 
                  onValueChange={(val) => setFormData({ ...formData, category_id: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите категорию" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Статус</label>
                <Select 
                  value={formData.status} 
                  onValueChange={(val) => setFormData({ ...formData, status: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="published">Опубликовано</SelectItem>
                    <SelectItem value="draft">Черновик</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2 space-y-2">
                <label className="text-sm font-medium">Изображение (URL или файл)</label>
                <div className="flex gap-2">
                  <Input 
                    placeholder="https://example.com/image.jpg" 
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
                <label className="text-sm font-medium">Источник (URL)</label>
                <Input 
                  placeholder="https://source.com/article" 
                  value={formData.source_url}
                  onChange={(e) => setFormData({ ...formData, source_url: e.target.value })}
                />
              </div>
              <div className="col-span-2 space-y-2">
                <label className="text-sm font-medium">Краткое описание</label>
                <Textarea 
                  placeholder="Краткое описание для превью..." 
                  className="min-h-[80px]"
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                />
              </div>
              <div className="col-span-2 space-y-2">
                <label className="text-sm font-medium">Содержание *</label>
                <Textarea 
                  placeholder="Текст новости..." 
                  className="min-h-[250px]"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                />
              </div>
              <div className="col-span-2 flex items-center gap-3 p-4 bg-muted/30 rounded-lg">
                <Switch 
                  checked={formData.is_featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })}
                />
                <div>
                  <label className="text-sm font-medium">Главная новость</label>
                  <p className="text-xs text-muted-foreground">Отображается в блоке "Главные новости"</p>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">SEO Title</label>
                <Input 
                  placeholder="Meta title для поисковиков" 
                  value={formData.meta_title}
                  onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">SEO Description</label>
                <Input 
                  placeholder="Meta description" 
                  value={formData.meta_description}
                  onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Отмена</Button>
              <Button onClick={handleSubmit}>Сохранить</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="list" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="list">Список новостей</TabsTrigger>
          <TabsTrigger value="parser">Парсер</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="mt-6">
          <div className="bg-muted/10 rounded-2xl border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Заголовок</TableHead>
                  <TableHead>Категория</TableHead>
                  <TableHead>Дата</TableHead>
                  <TableHead>Просмотры</TableHead>
                  <TableHead>Статус</TableHead>
                  <TableHead className="text-right">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8">Загрузка...</TableCell></TableRow>
                ) : news.length > 0 ? (
                  news.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium max-w-[300px] truncate">{item.title}</TableCell>
                      <TableCell>{categories.find(c => c.id === item.category_id)?.name || 'N/A'}</TableCell>
                      <TableCell className="text-xs">{format(new Date(item.created_at), 'dd.MM.yyyy', { locale: ru })}</TableCell>
                      <TableCell>{item.views || 0}</TableCell>
                      <TableCell>
                        <Badge variant={item.status === 'published' ? 'default' : 'outline'}>
                          {item.status === 'published' ? 'Опубликовано' : 'Черновик'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Pencil className="w-4 h-4 text-primary" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground italic">Новостей не найдено</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="parser" className="mt-6 space-y-6">
      <Card>
            <CardHeader><CardTitle>Парсинг новостей</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4 mb-4 border-b pb-4">
                <Button 
                  variant="outline" 
                  onClick={async () => {
                    setParsingUrl(true);
                    try {
                      const res = await fetch('/api/news/sync', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ type: 'main' })
                      });
                      const data = await res.json();
                      const formatted = data.map((item: any) => ({
                        title: item.title,
                        url: item.source_url,
                        content: item.original_content
                      }));
                      setParsedItems(prev => [...formatted, ...prev]);
                      toast.success('Банки.ру спарсен (тест)');
                    } finally {
                      setParsingUrl(false);
                    }
                  }}
                  disabled={parsingUrl}
                  className="gap-2"
                >
                  <Globe className="w-4 h-4" /> Banki.ru
                </Button>
                <Button 
                  variant="outline" 
                  onClick={async () => {
                    setParsingUrl(true);
                    try {
                      const res = await fetch('/api/news/sync', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ type: 'crypto' })
                      });
                      const data = await res.json();
                      const formatted = data.map((item: any) => ({
                        title: item.title,
                        url: item.source_url,
                        content: item.original_content
                      }));
                      setParsedItems(prev => [...formatted, ...prev]);
                      toast.success('ForkLog спарсен (тест)');
                    } finally {
                      setParsingUrl(false);
                    }
                  }}
                  disabled={parsingUrl}
                  className="gap-2"
                >
                  <Coins className="w-4 h-4" /> ForkLog
                </Button>
              </div>
              <div className="flex gap-2">
                <Input placeholder="URL новости (любой источник)" value={customUrl} onChange={e => setCustomUrl(e.target.value)} />
                <Button onClick={parseFromUrl} disabled={parsingUrl}>{parsingUrl ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Спарсить'}</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Select value={selectedParserCategory} onValueChange={setSelectedParserCategory}>
                  <SelectTrigger className="w-[200px]"><SelectValue placeholder="Категория для публикации" /></SelectTrigger>
                  <SelectContent>{categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {parsedItems.map((item, i) => (
            <Card key={i}>
              <CardContent className="pt-6 space-y-4">
                <div className="flex justify-between items-start gap-4">
                  <h3 className="font-bold text-lg">{item.title}</h3>
                  <Badge variant="outline" className="shrink-0">{new URL(item.url).hostname}</Badge>
                </div>
                {item.rewrittenContent ? (
                  <div className="text-sm bg-primary/5 p-4 rounded-xl border border-primary/10 whitespace-pre-wrap">{item.rewrittenContent.slice(0, 500)}...</div>
                ) : (
                  <div className="text-sm text-muted-foreground italic">Текст еще не уникализирован AI</div>
                )}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleOpenParserEdit(i)} className="gap-2"><Pencil className="w-4 h-4" /> Правка</Button>
                  <Button variant="outline" size="sm" onClick={() => rewriteItem(i)} disabled={rewriting === item.url} className="gap-2">
                    {rewriting === item.url ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />} AI Рерайт
                  </Button>
                  <Button size="sm" onClick={() => saveAsNews(i)} disabled={!item.rewrittenContent} className="gap-2"><Save className="w-4 h-4" /> Опубликовать</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>

      <Dialog open={isParserEditDialogOpen} onOpenChange={setIsParserEditDialogOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader><DialogTitle>Редактирование спарсеной новости</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><label className="text-sm font-medium">Заголовок</label><Input value={parserEditData.title} onChange={e => setParserEditData({...parserEditData, title: e.target.value})} /></div>
            <div className="space-y-2">
              <div className="flex justify-between items-center"><label className="text-sm font-medium">Контент</label><Button variant="ghost" size="sm" onClick={handleAiRewriteInEdit} disabled={rewriting === 'editing'} className="text-primary gap-2">{rewriting === 'editing' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />} AI Рерайт</Button></div>
              <Textarea className="min-h-[300px]" value={parserEditData.content} onChange={e => setParserEditData({...parserEditData, content: e.target.value})} />
            </div>
          </div>
          <DialogFooter><Button onClick={handleSaveParserEdit}>Сохранить изменения</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
