import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const NAV = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About Us' },
  { to: '/occasions', label: 'Events & Occasions' },
  { to: '/contact', label: 'Contact Us' },
];

export function Logo({ light = false, className = '', markClassName = 'h-9 sm:h-10' }) {
  return (
    <Link to="/" className={`group flex items-center gap-3 leading-none ${className}`} aria-label="LICHT Signature Souvenirs — home">
      <img src="/logo-192h.png" alt="" width="88" height="96" className={`w-auto ${markClassName}`} />
      <span className="flex flex-col items-start">
        <span className={`font-display text-[1.35rem] font-semibold tracking-[0.16em] sm:text-[1.55rem] ${light ? 'text-white' : 'text-ink'}`}>LICHT</span>
        <span className={`mt-1 hidden font-mono text-[9.5px] uppercase tracking-[0.18em] min-[380px]:block ${light ? 'text-white/60' : 'text-espresso-muted'}`}>Signature Souvenirs</span>
      </span>
    </Link>
  );
}

export default function Header() {
  const { cart, setCartOpen, user, wishlist } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { pathname } = useLocation();
  const overHero = false;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty('--progress', max > 0 ? Math.min(window.scrollY / max, 1).toFixed(4) : '0');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); setSearchOpen(false); }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const iconBtn = `relative flex h-10 w-10 items-center justify-center transition-colors ${overHero ? 'text-white hover:text-gold' : 'text-ink hover:text-gold'}`;
  const count = cart?.itemCount || 0;

  return (
    <>
      <header className={`sticky top-0 z-40 transition-all duration-500 ease-silk ${scrolled ? 'border-b border-espresso/10 bg-ivory/90 backdrop-blur' : 'bg-ivory'}`}>
        <div className="container-site">
          <div className="flex h-[68px] items-center justify-between gap-6 lg:h-[84px]">
            <div className="flex items-center gap-1">
              <button className={`${iconBtn} -ml-2 lg:hidden`} onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20} strokeWidth={1.5} /></button>
              <Logo light={overHero} />
            </div>
            <nav className="hidden items-center gap-9 lg:flex" aria-label="Main">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.to === '/'}
                  className={({ isActive }) => `relative text-[13px] font-medium transition-colors after:absolute after:-bottom-2 after:left-0 after:h-[2px] after:bg-gold after:transition-all ${isActive ? 'text-ink after:w-full' : 'text-espresso-soft after:w-0 hover:text-ink'}`}>
                  {n.label}
                </NavLink>
              ))}
            </nav>
            <div className="flex items-center justify-end gap-0.5">
              <button className={iconBtn} onClick={() => setSearchOpen(true)} aria-label="Search"><Search size={18} strokeWidth={1.6} /></button>
              {user?.admin && (
                <Link to="/admin" className="hidden items-center rounded-full border border-gold/60 bg-champagne/60 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-wide2 text-espresso transition hover:border-espresso hover:bg-espresso hover:text-ivory sm:inline-flex">
                  Admin
                </Link>
              )}
              <Link to={user ? (user.admin ? '/admin' : '/account') : '/login'} className={`${iconBtn} hidden sm:flex`} aria-label={user ? 'Your account' : 'Sign in'}>
                <User size={18} strokeWidth={1.6} />
              </Link>
              <Link to={user ? '/account/wishlist' : '/login'} className={iconBtn} aria-label="Wishlist">
                <Heart size={18} strokeWidth={1.6} />
                {wishlist.size > 0 && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-gold" />}
              </Link>
              <button className={iconBtn} onClick={() => setCartOpen(true)} aria-label={`Shopping bag, ${count} items`}>
                <ShoppingBag size={18} strokeWidth={1.6} />
                {count > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-gold px-1 text-[9.5px] font-semibold text-white">{count}</span>
                )}
              </button>
              <Link to="/contact" className="btn-dark ml-3 hidden !min-h-[40px] rounded-full !px-5 xl:inline-flex">Get in touch <ArrowRight size={14} /></Link>
            </div>
          </div>
        </div>
        {/* Reading progress: a hairline that fills as the page scrolls. */}
        <span className="scroll-progress absolute inset-x-0 bottom-0 h-[2px] bg-gold" aria-hidden="true" />
      </header>

      {/* Mobile menu */}
      <div className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? '' : 'pointer-events-none'}`} aria-hidden={!menuOpen}>
        <div className={`absolute inset-0 bg-ink/40 transition-opacity duration-500 ${menuOpen ? 'opacity-100' : 'opacity-0'}`} onClick={() => setMenuOpen(false)} />
        <aside className={`absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-ivory transition-transform duration-500 ease-silk ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex items-center justify-between border-b border-espresso/10 px-5 py-5">
            <Logo />
            <button className="flex h-10 w-10 items-center justify-center" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={20} strokeWidth={1.4} /></button>
          </div>
          <nav className="flex flex-1 flex-col overflow-y-auto px-5 py-4" aria-label="Mobile">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `border-b border-espresso/5 py-4 font-display text-2xl font-semibold uppercase tracking-tight ${isActive ? 'text-gold' : ''}`}>{n.label}</NavLink>
            ))}
            <NavLink to="/bulk-orders" className="border-b border-espresso/5 py-4 font-display text-2xl font-semibold uppercase tracking-tight">Bulk & Event Orders</NavLink>
            <NavLink to="/faq" className="border-b border-espresso/5 py-4 font-display text-2xl font-semibold uppercase tracking-tight">FAQ</NavLink>
          </nav>
          <div className="grid gap-3 border-t border-espresso/10 p-5">
            <Link to="/shop" className="btn-dark">Shop Now</Link>
            {user?.admin && <Link to="/admin" className="btn-outline">Admin Portal</Link>}
            <Link to={user ? '/account' : '/login'} className="btn-outline">{user ? 'My Account' : 'Sign In'}</Link>
          </div>
        </aside>
      </div>

      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </>
  );
}

function SearchOverlay({ onClose }) {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const input = useRef(null);
  useEffect(() => {
    input.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const submit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
    onClose();
  };
  return (
    <div className="fixed inset-0 z-50 animate-fadeIn bg-ivory/97 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Search">
      <div className="container-site flex justify-end pt-6">
        <button className="flex h-10 w-10 items-center justify-center" onClick={onClose} aria-label="Close search"><X size={22} strokeWidth={1.3} /></button>
      </div>
      <form onSubmit={submit} className="container-site mt-[12vh] max-w-3xl">
        <span className="eyebrow">Search the collection</span>
        <div className="mt-4 flex items-center gap-4 border-b border-espresso/30 pb-3">
          <Search size={22} strokeWidth={1.3} className="text-gold-deep" />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Speaker, coconut oil, power bank…"
            className="w-full border-0 bg-transparent p-0 font-display text-3xl placeholder:text-espresso-muted/50 focus:outline-none focus:ring-0 sm:text-5xl" />
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          {['Speaker', 'Coconut oil', 'Shea butter', 'Hair oil', 'Diffuser'].map((s) => (
            <button type="button" key={s} onClick={() => { navigate(`/shop?q=${encodeURIComponent(s.split(' ')[0])}`); onClose(); }}
              className="border border-espresso/15 px-4 py-2 text-xs tracking-wide text-espresso-soft hover:border-espresso">{s}</button>
          ))}
        </div>
      </form>
    </div>
  );
}
