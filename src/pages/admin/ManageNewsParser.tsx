import React, { useState, useEffect } from 'react';
import { blink } from '../../lib/blink';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Newspaper, RefreshCcw, Save, Loader2, Wand2, ExternalLink, Link2, Globe, Edit3, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { Textarea } from '../../components/ui/textarea';

interface ParsedNews {
  title: string;
  url: string;
  date: string;
  description?: string;
  content?: string;
  rewrittenContent?: string;
  image_url?: string;
  category_id?: string;
}

export const ManageNewsParser = () => {
  const { user } = useAuth();
  const [news, setNews] = useState<ParsedNews[]>([]);
  const [loading, setLoading] = useState(false);
  const [rewriting, setRewriting] = useState(false);
  const [categories, setCategories] = useState<{id: string, name: string}[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [parsingCustom, setParsingCustom] = useState(false);
  
  // Modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<ParsedNews | null>(null);
  const [editIndex, setEditIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const response = await fetch('/api/categories?type=article');
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      }
    };
    fetchCats();
  }, []);

  const openEditModal = (item: ParsedNews, index: number) => {
    setEditingNews({ ...item });
    setEditIndex(index);
    setIsEditModalOpen(true);
  };

  const handleSyncNews = async (type: 'finance' | 'crypto') => {
    setLoading(true);
    try {
      const response = await fetch('/api/news/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        const mappedData = data.map(item => ({
          title: item.title,
          url: item.source_url,
          date: new Date().toISOString(),
          content: item.original_content,
          image_url: item.image_url,
          category_id: item.category_id
        }));
        setNews(prev => [...mappedData, ...prev]);
        toast.success(`Найдено ${data.length} новостей`);
      }
    } catch (error) {
      toast.error('Ошибка при синхронизации новостей');
    } finally {
      setLoading(false);
    }
  };

  const parseFromUrl = async () => {
    if (!customUrl.trim()) {
      toast.error('Введите URL для парсинга');
      return;
    }

    setParsingCustom(true);
    try {
      const { markdown, metadata } = await blink.data.scrape(customUrl);
      const newItem: ParsedNews = {
        title: metadata?.title || 'Без названия',
        url: customUrl,
        date: new Date().toISOString(),
        description: metadata?.description || markdown.slice(0, 200),
        content: markdown.slice(0, 5000)
      };
      setNews(prev => [newItem, ...prev]);
      setCustomUrl('');
      toast.success('Страница успешно спарсена');
      // Open edit modal automatically for the newly parsed news
      openEditModal(newItem, 0);
    } catch (error) {
      toast.error('Ошибка при парсинге URL');
    } finally {
      setParsingCustom(false);
    }
  };

  const rewriteNewsWithAI = async () => {
    if (!editingNews) return;
    setRewriting(true);
    try {
      console.log('Sending rewrite request for:', editingNews.title);
      const response = await fetch('/api/news/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title: editingNews.title, 
          content: editingNews.content || editingNews.description || 'Нет контента для рерайта'
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Ошибка сервера при рерайте');
      }
      
      const data = await response.json();
      console.log('Rewrite response:', data);
      
      setEditingNews(prev => prev ? {
        ...prev,
        title: data.title || prev.title,
        rewrittenContent: data.content || prev.rewrittenContent || prev.content
      } : null);
      toast.success('AI рерайт выполнен');
    } catch (error: any) {
      console.error('AI Rewrite Error:', error);
      toast.error(`Ошибка AI рерайта: ${error.message}`);
    } finally {
      setRewriting(false);
    }
  };

  const handlePublish = async () => {
    if (!editingNews) {
      toast.error('Ошибка: данные новости не найдены');
      return;
    }
    
    if (!selectedCategory) {
      toast.error('Пожалуйста, выберите категорию для публикации');
      return;
    }

    const contentToPublish = editingNews.rewrittenContent || editingNews.content || editingNews.description;
    if (!contentToPublish) {
      toast.error('Ошибка: отсутствует текст новости');
      return;
    }

    try {
      console.log('Publishing news:', editingNews.title);
      const response = await fetch('/api/news/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editingNews.title,
          content: contentToPublish,
          category_id: selectedCategory,
          image_url: editingNews.image_url || '',
          source_url: editingNews.url,
          user_id: user?.id
        })
      });

      const result = await response.json();

      if (response.ok) {
        toast.success('Новость успешно опубликована!');
        // Small delay to ensure DB sync before UI update
        setTimeout(() => {
          if (editIndex !== null) {
            setNews(prev => prev.filter((_, i) => i !== editIndex));
          }
          setIsEditModalOpen(false);
          setEditingNews(null);
          setEditIndex(null);
        }, 500);
      } else {
        toast.error(`Ошибка при публикации: ${result.error || 'Неизвестная ошибка'}`);
      }
    } catch (error: any) {
      console.error('Publish Error:', error);
      toast.error(`Ошибка сети при публикации: ${error.message}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Newspaper className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold">Парсер новостей</h1>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => handleSyncNews('finance')} disabled={loading} variant="outline" className="gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
            Banki.ru (Финансы)
          </Button>
          <Button onClick={() => handleSyncNews('crypto')} disabled={loading} variant="outline" className="gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
            ForkLog (Крипто)
          </Button>
        </div>
      </div>

      <Card className="border-primary/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Link2 className="w-4 h-4 text-primary" />
            Парсинг по ссылке
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Вставьте URL новости"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              className="flex-1"
            />
            <Button onClick={parseFromUrl} disabled={parsingCustom} className="gap-2 shrink-0">
              {parsingCustom ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
              Спарсить
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="bg-muted/10 border rounded-2xl p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1">
            <label className="text-sm font-medium mb-1.5 block">Категория для публикации</label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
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
        </div>

        {news.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {news.map((item, index) => (
              <Card key={`${item.url}-${index}`} className="border-none bg-background shadow-sm overflow-hidden group">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1 space-y-1">
                      <h3 className="font-bold leading-tight group-hover:text-primary transition-colors line-clamp-2">
                        {item.title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          Источник: {new URL(item.url).hostname}
                        </span>
                        {item.date && (
                          <span className="flex items-center gap-1">
                            • {new Date(item.date).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="gap-2"
                        onClick={() => openEditModal(item, index)}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Редактировать
                      </Button>
                      <Button 
                        variant="default" 
                        size="sm" 
                        className="gap-2"
                        disabled={!selectedCategory}
                        onClick={() => {
                          setEditingNews(item);
                          setEditIndex(index);
                          // We use setTimeout to ensure state is updated before calling handlePublish
                          // because handlePublish depends on editingNews state
                          setTimeout(() => {
                            const publishBtn = document.getElementById('publish-direct-btn');
                            if (publishBtn) publishBtn.click();
                          }, 0);
                        }}
                      >
                        Опубликовать
                      </Button>
                      <button id="publish-direct-btn" className="hidden" onClick={handlePublish} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-background/50 rounded-xl border border-dashed">
            <p className="text-muted-foreground text-sm">Новостей пока нет. Нажмите «Финансы» или «Крипто» для загрузки.</p>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Редактирование новости</DialogTitle>
          </DialogHeader>
          
          {editingNews && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Заголовок</label>
                <Input 
                  value={editingNews.title} 
                  onChange={(e) => setEditingNews({...editingNews, title: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Оригинал</label>
                  <Textarea 
                    className="h-[300px] text-xs" 
                    readOnly 
                    value={editingNews.content || editingNews.description || ''} 
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Результат (AI Рерайт)</label>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-8 text-primary gap-1"
                      onClick={rewriteNewsWithAI}
                      disabled={rewriting}
                    >
                      {rewriting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                      Улучшить AI
                    </Button>
                  </div>
                  <Textarea 
                    className="h-[300px]" 
                    value={editingNews.rewrittenContent || editingNews.content || ''}
                    onChange={(e) => setEditingNews({...editingNews, rewrittenContent: e.target.value})}
                  />
                </div>
              </div>

              {editingNews.image_url && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Изображение</label>
                  <img src={editingNews.image_url} alt="News" className="w-full h-40 object-cover rounded-lg" />
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>Отмена</Button>
            <Button 
              onClick={handlePublish} 
              disabled={!selectedCategory || !editingNews || (!editingNews.rewrittenContent && !editingNews.content && !editingNews.description)}
            >
              Опубликовать на сайте
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
