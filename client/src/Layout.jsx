import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Icons, Logo } from './ui.jsx';
import { useAuth } from './auth.jsx';
import { useCart } from './cart.jsx';

const NAV = [
  { to: '/catalog', label: 'Каталог', match: (loc) => loc.pathname === '/catalog' && !new URLSearchParams(loc.search).get('type') },
  { to: '/catalog?type=TEMPORARY', label: 'Выставки', match: (loc) => loc.pathname === '/catalog' && new URLSearchParams(loc.search).get('type') === 'TEMPORARY' },
  { to: '/museums', label: 'Музеи', match: (loc) => loc.pathname === '/museums' },
  { to: '/tickets', label: 'Билеты', match: (loc) => loc.pathname === '/tickets' }
];

function RouteEffects() {
  const { pathname } = useLocation();
  const prevPath = useRef(null);
  useEffect(() => {
    if (prevPath.current === null) { prevPath.current = pathname; return; }
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    window.scrollTo(0, 0);
    const main = document.getElementById('main');
    if (main) {
      main.setAttribute('tabindex', '-1');
      main.focus({ preventScroll: true });
    }
  }, [pathname]);
  return null;
}

export function Header() {
  const { user } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => { setMenuOpen(false); setSearchOpen(false); }, [location.pathname, location.search]);
  useEffect(() => { if (searchOpen) inputRef.current?.focus(); }, [searchOpen]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { setMenuOpen(false); setSearchOpen(false); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate('/catalog?q=' + encodeURIComponent(query.trim()));
    setQuery('');
    setSearchOpen(false);
  };

  return (
    <>
      <a href="#main" className="skip-link">Перейти к содержанию</a>
      <header className="header">
        <div className="container header__inner">
          <button
            className="burger icon-btn" onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menuOpen} aria-controls="mobile-menu"
          >
            {menuOpen ? <Icons.close size={22} /> : <Icons.menu size={22} />}
          </button>

          <Link to="/" className="logo" aria-label="ArtSpace — на главную">
            <svg viewBox="0 0 36 36" aria-hidden="true">
              <path d="M30 4c-9 1-16 7.5-18 16l-2 9 2.5-1c8.5-2 14.8-8.5 16.5-16.5L30 4Z" fill="#EDE7DA" />
              <path d="M9 29 27 10" stroke="#F2001B" strokeWidth="1.1" fill="none" />
            </svg>
            <span className="logo__text">ArtSpace</span>
          </Link>

          <nav className="nav" aria-label="Основная навигация">
            {NAV.map((n) => {
              const active = n.match(location);
              return (
                <Link key={n.label} to={n.to} className={active ? 'is-active' : undefined} aria-current={active ? 'page' : undefined}>
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <div className="header__actions">
            {searchOpen ? (
              <form onSubmit={submit} className="search-form">
                <input
                  ref={inputRef} className="field__input search-input" type="search"
                  placeholder="Поиск выставки" value={query} aria-label="Поиск выставки"
                  onChange={(e) => setQuery(e.target.value)}
                />
              </form>
            ) : (
              <button className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="Поиск" aria-expanded={searchOpen}>
                <Icons.search />
              </button>
            )}
            <Link to="/cart" className="icon-btn" aria-label={'Корзина, билетов: ' + count}>
              <Icons.bag />
              {count > 0 && <span className="badge" aria-hidden="true">{count}</span>}
            </Link>
            <Link to={user ? '/profile' : '/login'} className="icon-btn is-active" aria-label={user ? 'Профиль' : 'Войти'}>
              <Icons.user />
            </Link>
          </div>
        </div>

        {menuOpen && (
          <div className="menu" id="mobile-menu" ref={menuRef}>
            <nav className="container menu__inner" aria-label="Меню разделов">
              {NAV.map((n) => (
                <Link key={n.label} to={n.to} className={n.match(location) ? 'is-active' : undefined}>{n.label}</Link>
              ))}
              <Link to={user ? '/tickets' : '/login'}>Мои билеты</Link>
              <Link to={user ? '/favorites' : '/login'}>Избранное</Link>
              {user?.role === 'ADMIN' && <Link to="/admin">Редактор выставок</Link>}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="stack stack-8">
          <span className="caption">ArtSpace · каталог музеев и выставок</span>
          <span>Москва, Волхонка, 12 · hello@artspace.ru · +7 495 000-00-00</span>
        </div>
        <div className="stack stack-8" style={{ textAlign: 'right' }}>
          <span className="caption">© 2026</span>
          <button className="link-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Наверх</button>
        </div>
      </div>
    </footer>
  );
}

export function BottomNav() {
  const items = [
    { to: '/catalog', label: 'Каталог', icon: Icons.globe, match: (p) => p === '/catalog' || p.startsWith('/exhibitions') },
    { to: '/', label: 'Главная', icon: Icons.cal, match: (p) => p === '/' },
    { to: '/tickets', label: 'Билеты', icon: Icons.ticket, match: (p) => p === '/tickets' },
    { to: '/profile', label: 'Профиль', icon: Icons.user, match: (p) => p === '/profile' }
  ];
  const { pathname } = useLocation();
  return (
    <nav className="bottom-nav" aria-label="Мобильная навигация">
      {items.map((i) => {
        const active = i.match(pathname);
        return (
          <Link key={i.to} to={i.to} className={active ? 'is-active' : undefined} aria-current={active ? 'page' : undefined}>
            <i.icon size={22} />
            <span>{i.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function Layout() {
  return (
    <>
      <RouteEffects />
      <Header />
      <main id="main"><Outlet /></main>
      <Footer />
      <BottomNav />
    </>
  );
}
