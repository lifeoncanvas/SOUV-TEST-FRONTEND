import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { DEFAULT_IMAGE } from '../lib/images';
import { espees, pounds } from '../lib/format';

const SITE = 'LICHT Signature Souvenirs';

/** Per-page title, description, canonical and Open Graph tags, plus optional JSON-LD. */
export function Seo({ title, description, image, type = 'website', jsonLd, noindex }) {
  const { pathname } = useLocation();
  const full = title ? `${title} — ${SITE}` : `${SITE} — Memorable Moments. Beautifully Preserved.`;
  const origin = typeof window !== 'undefined' && window.location.origin && !window.location.origin.includes('localhost')
    ? window.location.origin
    : 'https://lichtsignaturesouvenirs.store';
  const url = typeof window !== 'undefined' ? `${window.location.origin}${pathname}` : `${origin}${pathname}`;
  const fullImage = image
    ? (image.startsWith('http') ? image : `${origin}${image.startsWith('/') ? '' : '/'}${image}`)
    : `${origin}/logo.png`;

  return (
    <Helmet>
      <title>{full}</title>
      {description && <meta name="description" content={description} />}
      <link rel="canonical" href={url} />
      <meta property="og:title" content={full} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={fullImage} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={fullImage} />
      {noindex && <meta name="robots" content="noindex" />}
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Helmet>
  );
}

/** Lazy image with a soft fade-in, warm placeholder tone, and frontend fallback. */
export function Img({ src, alt = '', className = '', imgClassName = '', eager = false, sizes, fallback = DEFAULT_IMAGE }) {
  const [imgSrc, setImgSrc] = useState(src || fallback);
  // Remember which picture finished loading rather than a plain flag, so a load that fires before this
  // component's effects run (cached or bundled images) is never undone and the picture cannot stay hidden.
  const [loadedSrc, setLoadedSrc] = useState(null);
  const ref = useRef(null);
  const loaded = loadedSrc === imgSrc;

  useEffect(() => {
    setImgSrc(src || fallback);
  }, [src, fallback]);

  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth > 0) setLoadedSrc(imgSrc);
  }, [imgSrc]);

  const handleError = () => {
    if (fallback && imgSrc !== fallback) {
      setImgSrc(fallback);
    } else if (imgSrc !== DEFAULT_IMAGE) {
      setImgSrc(DEFAULT_IMAGE);
    }
  };

  return (
    <div className={`relative overflow-hidden bg-champagne ${className}`}>
      {imgSrc && (
        <img
          ref={ref}
          src={imgSrc}
          alt={alt}
          sizes={sizes}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoadedSrc(imgSrc)}
          onError={handleError}
          className={`h-full w-full object-cover transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      )}
    </div>
  );
}

/** Adds the `in` class once the element scrolls into view. */
export function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return undefined; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); }
    }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>{children}</Tag>;
}

export function SectionHeading({ eyebrow, title, text, align = 'center', className = '' }) {
  const a = align === 'center' ? 'mx-auto text-center items-center' : 'items-start';
  return (
    <Reveal className={`flex max-w-2xl flex-col gap-4 ${a} ${className}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 className="display-lg text-balance">{title}</h2>
      {text && <p className="lede max-w-xl">{text}</p>}
    </Reveal>
  );
}

/** Thin gold ornament: line — diamond — line. */
export function Ornament({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`} aria-hidden="true">
      <span className="h-px w-10 bg-ink/30" />
      <span className="h-1.5 w-1.5 bg-gold" />
      <span className="h-px w-10 bg-ink/30" />
    </div>
  );
}

export function Spinner({ className = '' }) {
  return <span className={`inline-block h-4 w-4 animate-spin rounded-full border border-current border-t-transparent ${className}`} aria-label="Loading" />;
}

export function PageLoader() {
  return <div className="flex min-h-[50vh] items-center justify-center text-gold-deep"><Spinner className="h-6 w-6" /></div>;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-20 text-center">
      <p className="display-md">Something didn't arrive.</p>
      <p className="lede">{message}</p>
      {onRetry && <button className="btn-outline" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-20 text-center">
      <Ornament />
      <p className="display-md">{title}</p>
      {text && <p className="lede">{text}</p>}
      {action}
    </div>
  );
}

export function Field({ label, error, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="label">{label}</span>}
      {children}
      {error && <span className="mt-1 block text-xs text-red-800">{error}</span>}
    </label>
  );
}

export function Notice({ tone = 'default', children }) {
  const tones = {
    default: 'border-ink/15 bg-white text-espresso',
    success: 'border-emerald-900/20 bg-emerald-50 text-emerald-900',
    error: 'border-red-900/20 bg-red-50 text-red-900',
  };
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`border px-4 py-3 text-sm ${tones[tone]}`}>{children}</div>;
}

export function Stars({ value = 5, className = '' }) {
  return (
    <span className={`inline-flex gap-0.5 text-gold ${className}`} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= Math.round(value) ? '' : 'opacity-25'}>★</span>)}
    </span>
  );
}

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Adds `in` once the element is on screen (same trigger as Reveal), for elements that animate themselves. */
export function useInView(ref, margin = '0px 0px -10% 0px') {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) { setInView(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return inView;
}

/** Gentle scroll parallax: moves the element by `speed` × its distance from the viewport centre. */
export function useParallax(ref, speed = 0.08) {
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const offset = (r.top + r.height / 2 - window.innerHeight / 2) * -speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.08)`;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(frame); };
  }, [ref, speed]);
}

/** Counts up to a number the first time it scrolls into view. Non-numeric values are shown as they are. */
export function CountUp({ value, duration = 1200, format = (n) => n.toLocaleString() }) {
  const ref = useRef(null);
  const inView = useInView(ref, '0px');
  const target = typeof value === 'number' ? value : Number(value);
  const numeric = Number.isFinite(target) && value !== '' && value !== null;
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!numeric || !inView) return undefined;
    if (reducedMotion()) { setN(target); return undefined; }
    let raf;
    const start = performance.now();
    const tick = (t) => {
      const k = Math.min((t - start) / duration, 1);
      setN(target * (1 - (1 - k) ** 3));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, numeric, target, duration]);
  if (!numeric) return <span ref={ref}>{value}</span>;
  return <span ref={ref} className="tabular-nums">{format(Number.isInteger(target) ? Math.round(n) : n)}</span>;
}

/** Shows price in Espees (ESP) first with pounds (GBP) underneath. */
export function Price({ value, gbp, prefix = '', className = '', espeeClassName = '', poundClassName = 'text-[0.82em] opacity-75', strike = false, align = 'start' }) {
  const alignCls = align === 'end' ? 'items-end text-right' : align === 'center' ? 'items-center text-center' : 'items-start text-left';
  const gbpDisplay = gbp != null
    ? new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(gbp))
    : pounds(value);
  return (
    <span className={`inline-flex flex-col leading-tight tabular-nums ${alignCls} ${strike ? 'line-through' : ''} ${className}`}>
      <span className={espeeClassName}>{prefix}{espees(value)}</span>
      <span className={`mt-0.5 ${poundClassName}`}>{prefix}{gbpDisplay}</span>
    </span>
  );
}
