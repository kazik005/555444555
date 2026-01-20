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
import { Handshake, Plus, Pencil, Trash2, ExternalLink } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';

interface AffiliateProgram {
  id: string;
  name: string;
  category: string;
  commission: string;
  link: string;
  description: string;
}

export const ManageAffiliates = () => {
  const { user } = useAuth();
  const [programs, setPrograms] = useState<AffiliateProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    commission: '',
    link: '',
    description: ''
  });

  const fetchData = async () => {
    try {
      const db = blink.db as any;
      const data = await db.affiliatePrograms.list();
      setPrograms(data as AffiliateProgram[]);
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
        await db.affiliatePrograms.update(editingId, { ...formData, user_id: user.id });
        toast.success('Обновлено');
      } else {
        await db.affiliatePrograms.create({ ...formData, user_id: user.id });
        toast.success('Создано');
      }
      setIsDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error('Ошибка');
    }
  };

  const handleEdit = (p: AffiliateProgram) => {
    setEditingId(p.id);
    setFormData({
      name: p.name,
      category: p.category,
      commission: p.commission,
      link: p.link,
      description: p.description
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Удалить?')) return;
    try {
      await (blink.db as any).affiliatePrograms.delete(id);
      toast.success('Удалено');
      fetchData();
    } catch (error) {
      toast.error('Ошибка');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ name: '', category: '', commission: '', link: '', description: '' });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Handshake className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold">Партнерские программы</h1>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Добавить программу
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Редактировать' : 'Добавить'} программу</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <Input placeholder="Название" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <Input placeholder="Категория" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
              <Input placeholder="Комиссия" value={formData.commission} onChange={e => setFormData({...formData, commission: e.target.value})} />
              <Input placeholder="Ссылка" value={formData.link} onChange={e => setFormData({...formData, link: e.target.value})} />
            </div>
            <DialogFooter>
              <Button onClick={handleSubmit}>Сохранить</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-muted/10 rounded-2xl border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Название</TableHead>
              <TableHead>Категория</TableHead>
              <TableHead>Комиссия</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {programs.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.category}</TableCell>
                <TableCell>{p.commission}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(p)}><Pencil className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
