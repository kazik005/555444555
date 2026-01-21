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
        { name: 'Крипто', href: '/crypto', icon: Coins, key: 'crypto' },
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
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="absolute inset-x-0 -bottom-[1px] h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 group shrink-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary via-primary/80 to-accent flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary/20 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:shadow-primary/40">
                M
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tight bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent hidden sm:block leading-none">
                  M-etod Hub
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 hidden sm:block leading-none mt-1">
                  Finance portal
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-4 overflow-x-auto no-scrollbar py-2">
              {allItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary flex items-center gap-2 px-3 py-1.5 rounded-lg whitespace-nowrap",
                    location.pathname === item.href ? "text-primary bg-primary/10 shadow-sm" : "text-muted-foreground hover:bg-muted/50"
                  )}
                >
                  <item.icon className="w-4 h-4" />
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
          "fixed inset-y-0 right-0 top-16 w-full max-w-sm z-50 bg-background/95 backdrop-blur-2xl border-l border-primary/10 shadow-2xl transition-all duration-500 ease-in-out sm:hidden overflow-y-auto",
          isMenuOpen ? "translate-x-0 opacity-100" : "translate-x-full opacity-0 pointer-events-none"
        )}
        style={{ height: 'calc(100vh - 4rem)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
        <div className="p-6 space-y-8 pb-32 relative z-10">
          {/* User Status for Mobile */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-muted/50 to-muted/30 border border-primary/10 shadow-inner">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/20 flex items-center justify-center shadow-sm">
                  <UserCircle className="w-7 h-7 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-black truncate text-foreground">{user.displayName || user.email}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-bold">Активный профиль</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="w-full">
                  <Button variant="outline" className="w-full h-12 border-primary/20 hover:bg-primary/5 rounded-xl font-bold">Войти</Button>
                </Link>
                <Link to="/register" onClick={() => setIsMenuOpen(false)} className="w-full">
                  <Button className="w-full h-12 bg-gradient-to-r from-primary to-accent hover:opacity-90 rounded-xl font-bold shadow-lg shadow-primary/20">Регистрация</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Grouped Navigation */}
          {navGroups.map((group, idx) => (
            <div key={idx} className="space-y-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 px-2">
                {group.label}
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={cn(
                      "flex items-center justify-between p-3.5 rounded-2xl transition-all duration-300 active:scale-[0.97]",
                      location.pathname === item.href 
                        ? "bg-gradient-to-r from-primary/15 to-accent/10 text-primary shadow-sm border border-primary/10" 
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-9 h-9 rounded-xl flex items-center justify-center shadow-sm transition-colors",
                        location.pathname === item.href ? "bg-primary text-white shadow-primary/20" : "bg-muted/80"
                      )}>
                        <item.icon className="w-4.5 h-4.5" />
                      </div>
                      <span className="font-bold text-sm tracking-tight">{item.name}</span>
                    </div>
                    <ChevronRight className={cn(
                      "w-4 h-4 transition-transform",
                      location.pathname === item.href ? "translate-x-0.5 text-primary" : "opacity-20"
                    )} />
                  </Link>
                ))}
              </div>
            </div>
          ))}

          {isAdmin && (
            <div className="pt-4 border-t border-primary/10">
              <Link
                to="/admin"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-4 p-4 rounded-2xl bg-primary/5 text-primary font-black hover:bg-primary/10 transition-all border border-primary/10"
              >
                <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                  <Settings className="w-4.5 h-4.5" />
                </div>
                <span className="text-sm tracking-tight">Панель управления</span>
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
