import React from 'react';
import { 
  Send, 
  Share2, 
  MessageCircle, 
  Twitter, 
  Link as LinkIcon,
  MessageSquareMore,
  Smartphone
} from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'react-hot-toast';

interface ShareButtonsProps {
  title: string;
  url?: string;
  className?: string;
}

export const ShareButtons: React.FC<ShareButtonsProps> = ({ 
  title, 
  url = window.location.href, 
  className = "" 
}) => {
  const shareData = {
    title,
    url: url.startsWith('http') ? url : window.location.origin + url
  };

  const handleShare = (platform: string) => {
    const encodedUrl = encodeURIComponent(shareData.url);
    const encodedTitle = encodeURIComponent(shareData.title);

    let shareUrl = '';

    switch (platform) {
      case 'telegram':
        shareUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`;
        break;
      case 'whatsapp':
        shareUrl = `https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`;
        break;
      case 'vk':
        shareUrl = `https://vk.com/share.php?url=${encodedUrl}&title=${encodedTitle}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;
        break;
      case 'max':
        // Messenger Max (generic sharing intent or specific link if known, using generic for max)
        shareUrl = `https://max.me/share?url=${encodedUrl}&text=${encodedTitle}`;
        break;
      case 'imo':
        // IMO doesn't have a direct public web share URL like Telegram, 
        // but we can use the imo:// protocol for mobile or a generic message
        shareUrl = `imo://send?text=${encodedTitle}%20${encodedUrl}`;
        break;
      case 'copy':
        try {
          navigator.clipboard.writeText(shareData.url);
          toast.success('Ссылка скопирована!');
          return;
        } catch (err) {
          toast.error('Не удалось скопировать');
          return;
        }
    }

    if (shareUrl) {
      // For imo protocol, we need to handle potential failure if app not installed
      if (platform === 'imo') {
        window.location.href = shareUrl;
      } else {
        window.open(shareUrl, '_blank', 'noopener,noreferrer');
      }
    }
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error('Share failed:', err);
        }
      }
    } else {
      handleShare('copy');
    }
  };

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="text-sm font-medium text-muted-foreground mr-2">Поделиться:</span>
      
      <Button 
        variant="outline" 
        size="icon" 
        className="h-8 w-8 rounded-full bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-white border-none"
        onClick={() => handleShare('telegram')}
        title="Telegram"
      >
        <Send className="h-4 w-4" />
      </Button>

      <Button 
        variant="outline" 
        size="icon" 
        className="h-8 w-8 rounded-full bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white border-none"
        onClick={() => handleShare('whatsapp')}
        title="WhatsApp"
      >
        <MessageCircle className="h-4 w-4" />
      </Button>

      <Button 
        variant="outline" 
        size="icon" 
        className="h-8 w-8 rounded-full bg-blue-600/10 text-blue-600 hover:bg-blue-600 hover:text-white border-none"
        onClick={() => handleShare('vk')}
        title="VK"
      >
        <Share2 className="h-4 w-4" />
      </Button>

      <Button 
        variant="outline" 
        size="icon" 
        className="h-8 w-8 rounded-full bg-sky-500/10 text-sky-500 hover:bg-sky-500 hover:text-white border-none"
        onClick={() => handleShare('twitter')}
        title="Twitter"
      >
        <Twitter className="h-4 w-4" />
      </Button>

      <Button 
        variant="outline" 
        size="icon" 
        className="h-8 w-8 rounded-full bg-orange-500/10 text-orange-500 hover:bg-orange-500 hover:text-white border-none"
        onClick={() => handleShare('max')}
        title="Messenger Max"
      >
        <MessageSquareMore className="h-4 w-4" />
      </Button>

      <Button 
        variant="outline" 
        size="icon" 
        className="h-8 w-8 rounded-full bg-cyan-500/10 text-cyan-500 hover:bg-cyan-500 hover:text-white border-none"
        onClick={() => handleShare('imo')}
        title="IMO"
      >
        <Smartphone className="h-4 w-4" />
      </Button>

      <Button 
        variant="outline" 
        size="icon" 
        className="h-8 w-8 rounded-full bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground border-none"
        onClick={nativeShare}
        title="Копировать ссылку"
      >
        <LinkIcon className="h-4 w-4" />
      </Button>
    </div>
  );
};
