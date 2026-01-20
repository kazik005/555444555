import React, { useState, useEffect } from 'react';
import { blink } from '../../lib/blink';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { MessageSquare, Send, Loader2, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toast } from 'react-hot-toast';

interface Comment {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  user_name?: string;
  user_avatar?: string;
}

interface CommentsSectionProps {
  contentId: string;
  contentType: 'article' | 'news';
}

export const CommentsSection: React.FC<CommentsSectionProps> = ({ contentId, contentType }) => {
  const { user, isAdmin } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = async () => {
    try {
      const data = await blink.db.comments.list({
        where: { content_id: contentId, content_type: contentType },
        orderBy: { created_at: 'desc' }
      });
      setComments(data as Comment[]);
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [contentId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Пожалуйста, войдите, чтобы оставить комментарий');
      return;
    }
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      await blink.db.comments.create({
        content_id: contentId,
        content_type: contentType,
        user_id: user.id,
        user_name: user.displayName || user.email,
        content: newComment.trim(),
      });
      setNewComment('');
      toast.success('Комментарий добавлен');
      fetchComments();
    } catch (error) {
      toast.error('Ошибка при добавлении комментария');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!window.confirm('Удалить комментарий?')) return;
    try {
      await blink.db.comments.delete(commentId);
      toast.success('Комментарий удален');
      fetchComments();
    } catch (error) {
      toast.error('Ошибка при удалении');
    }
  };

  return (
    <div className="space-y-8 mt-12 border-t pt-8">
      <div className="flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-primary" />
        <h3 className="text-xl font-bold">Комментарии ({comments.length})</h3>
      </div>

      {user ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            placeholder="Оставьте свой комментарий..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="min-h-[100px] resize-none"
          />
          <div className="flex justify-end">
            <Button type="submit" disabled={submitting || !newComment.trim()}>
              {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
              Отправить
            </Button>
          </div>
        </form>
      ) : (
        <div className="bg-muted/30 rounded-xl p-6 text-center border-2 border-dashed">
          <p className="text-muted-foreground mb-4">Войдите, чтобы оставлять комментарии</p>
          <Button variant="outline" asChild>
            <a href="/login">Войти</a>
          </Button>
        </div>
      )}

      <div className="space-y-6">
        {loading ? (
          [1, 2].map(i => <div key={i} className="h-24 bg-muted animate-pulse rounded-xl" />)
        ) : comments.length === 0 ? (
          <p className="text-center text-muted-foreground py-8 italic">Пока нет комментариев. Будьте первым!</p>
        ) : (
          comments.map(comment => (
            <div key={comment.id} className="flex gap-4 group">
              <Avatar>
                <AvatarFallback>{comment.user_name?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{comment.user_name}</span>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(comment.created_at), 'd MMMM yyyy, HH:mm', { locale: ru })}
                    </span>
                  </div>
                  {(isAdmin || (user && user.id === comment.user_id)) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(comment.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                  {comment.content}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
