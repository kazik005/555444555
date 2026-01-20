import React, { useEffect, useState } from 'react';
import { blink } from '../../lib/blink';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Switch } from '../../components/ui/switch';
import { Settings, Eye, EyeOff } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const ManageSettings = () => {
  const [sections, setSections] = useState<any>({});
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const data = await (blink.db as any).settings.get('visibility');
      setSections(data?.value || {
        offers: true,
        articles: true,
        news: true,
        crypto: true,
        forum: true,
        affiliates: true,
        rates: true
      });
    } catch (error) {
      console.error('Fetch settings error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleSection = async (key: string) => {
    const newVal = { ...sections, [key]: !sections[key] };
    setSections(newVal);
    try {
      await (blink.db as any).settings.set('visibility', { value: newVal });
      toast.success('Настройки сохранены');
    } catch (error) {
      toast.error('Ошибка сохранения');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2">
        <Settings className="text-primary" /> Настройки сайта
      </h1>
      <Card>
        <CardHeader><CardTitle>Видимость разделов</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(sections).map(([key, visible]: [string, any]) => (
            <div key={key} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                {visible ? <Eye className="w-4 h-4 text-primary" /> : <EyeOff className="w-4 h-4 text-muted-foreground" />}
                <span className="capitalize">{key}</span>
              </div>
              <Switch checked={visible} onCheckedChange={() => toggleSection(key)} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
