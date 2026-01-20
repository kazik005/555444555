import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { 
  LayoutDashboard, 
  MessageSquare, 
  TrendingUp, 
  FileText, 
  Settings, 
  LogOut, 
  Menu,
  X,
  CreditCard,
  LogIn,
  UserCircle,
  Newspaper,
  Coins,
  Sparkles,
  Ticket,
  ChevronRight,
  Wallet,
  Link as LinkIcon
} from 'lucide-react';
import { blink } from '../../lib/blink';
import { cn } from '../../lib/utils';

export const Navbar = () => {
  const { user, isAdmin, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  const [sections, setSections] = useState<any>({
    offers: true,
    articles: true,
    news: true,
    crypto: true,
    forum: true,
    affiliates: true,
    rates: true
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await (blink.db as any).settings.get('visibility');
        if (data?.value) setSections(data.value);
      } catch (e) {}
    };
    fetchSettings();
  }, []);

  const navGroups = [
    {
      label: 'Финансовые услуги',
      items: [
        { name: 'Все займы', href: '/offers?category=loans', icon: Wallet, key: 'offers' },
        { name: 'Кредиты', href: '/offers?category=credits', icon: CreditCard, key: 'offers' },
        { name: 'Кредитные карты', href: '/offers?category=cards', icon: CreditCard, key: 'offers' },
        { name: 'Партнерки', href: '/affiliates', icon: LinkIcon, key: 'affiliates' },
      ]
    },
    {
      label: 'Полезное',
      items: [
        { name: 'Все статьи', href: '/articles', icon: FileText, key: 'articles' },
        { name: 'Бизнес идеи', href: '/articles?category=business', icon: Sparkles, key: 'articles' },
        { name: 'Промокоды', href: '/promos', icon: Ticket, key: 'articles' },
      ]
    },
    {
      label: 'Инструменты и Рынок',
      items: [
        { name: 'Курсы валют', href: '/rates', icon: TrendingUp, key: 'rates' },
        { name: 'Крипто', href: '/news', icon: Coins, key: 'crypto' },
        { name: 'Новости', href: '/news', icon: Newspaper, key: 'news' },
      ]
    },
    {
      label: 'Сообщество',
      items: [
        { name: 'Форум', href: '/forum', icon: MessageSquare, key: 'forum' },
      ]
    }
  ].map(group => ({
    ...group,
    items: group.items.filter(item => sections[item.key as keyof typeof sections] !== false)
  })).filter(group => group.items.length > 0);

  const allItems = navGroups.flatMap(group => group.items);

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 group shrink-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary via-primary/80 to-accent flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary/20 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:shadow-primary/40">
                M
              </div>
              <div className="flex flex-col">
// Removing explicit mention of Blink as a brand where not necessary for technical functionality
// The variable name 'blink' remains for SDK compatibility but UI text is updated
                <span className="text-xl font-black tracking-tight bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent hidden sm:block leading-none">
                  M-etod Hub
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 hidden sm:block leading-none mt-1">
                  Finance portal
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-4">
              {allItems.slice(0, 6).map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary flex items-center gap-2 px-2 py-1 rounded-md",
                    location.pathname === item.href ? "text-primary bg-primary/5" : "text-muted-foreground"
                  )}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link to="/admin" className="hidden sm:block">
                <Button variant="ghost" size="sm" className="gap-2 h-9 px-3">
                  <Settings className="w-4 h-4 text-primary" />
                  Админ
                </Button>
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => logout()} className="gap-2 h-9 px-3">
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Выйти</span>
                </Button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="h-9 px-3">
                    Войти
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" className="h-9 px-4 bg-primary shadow-sm hover:shadow-md transition-all">
                    Регистрация
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <div className="lg:hidden flex items-center">
              <button
                className="p-2 -mr-2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="Toggle menu"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Improved Mobile Menu Overlay */}
      {isMenuOpen && (
        <div 
          className="fixed inset-0 top-16 z-40 bg-black/50 backdrop-blur-sm sm:hidden" 
          onClick={() => setIsMenuOpen(false)} 
        />
      )}

      {/* Improved Mobile Menu Content */}
      <div 
        className={cn(
          "fixed inset-y-0 right-0 top-16 w-full max-w-sm z-50 bg-background border-l shadow-2xl transition-all duration-300 ease-in-out sm:hidden overflow-y-auto",
          isMenuOpen ? "translate-x-0 opacity-100" : "translate-x-full opacity-0 pointer-events-none"
        )}
        style={{ height: 'calc(100vh - 4rem)' }}
      >
        <div className="p-6 space-y-8 pb-32">
          {/* User Status for Mobile */}
          <div className="p-4 rounded-2xl bg-muted/30 border border-border/50">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <UserCircle className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{user.displayName || user.email}</p>
                  <p className="text-xs text-muted-foreground">Активный пользователь</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="w-full">
                  <Button variant="outline" className="w-full h-11">Войти</Button>
                </Link>
                <Link to="/register" onClick={() => setIsMenuOpen(false)} className="w-full">
                  <Button className="w-full h-11">Регистрация</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Grouped Navigation */}
          {navGroups.map((group, idx) => (
            <div key={idx} className="space-y-3">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 px-2">
                {group.label}
              </h3>
              <div className="grid grid-cols-1 gap-1">
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-xl transition-all active:scale-[0.98]",
                      location.pathname === item.href 
                        ? "bg-primary/10 text-primary shadow-sm" 
                        : "text-muted-foreground hover:bg-muted/50"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center",
                        location.pathname === item.href ? "bg-primary/20" : "bg-muted/50"
                      )}>
                        <item.icon className="w-4 h-4" />
                      </div>
                      <span className="font-medium text-sm">{item.name}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-30" />
                  </Link>
                ))}
              </div>
            </div>
          ))}

          {isAdmin && (
            <div className="pt-2 border-t border-border/50">
              <Link
                to="/admin"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-xl text-primary font-bold hover:bg-primary/5 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Settings className="w-4 h-4" />
                </div>
                <span className="text-sm">Админ панель</span>
              </Link>
            </div>
          )}

          {user && (
            <div className="pt-2 border-t border-border/50">
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 h-12 text-destructive hover:bg-destructive/5 hover:text-destructive px-3 rounded-xl"
                onClick={() => {
                  logout();
                  setIsMenuOpen(false);
                }}
              >
                <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                  <LogOut className="w-4 h-4" />
                </div>
                <span className="font-medium">Выйти из аккаунта</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
