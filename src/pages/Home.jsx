import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import { espees, pounds } from '../lib/format';
import ProductCard from '../components/ProductCard';
import { NewsletterForm } from '../components/Footer';
import { getCategoryFallback, productImages, resolveCategoryImage } from '../lib/images';
import { CountUp, Img, Price, Reveal, Seo, Spinner, Stars, useInView, useParallax } from '../components/ui';
import { occasionImage } from '../lib/siteImages';

/* Products shown like a spec sheet on the homepage. Change the slugs to feature other products. */
const HERO_PRODUCT = 'volcano-aroma-diffuser-wood';
const SPOTLIGHT_PRODUCT = 'portable-speaker-3-inch';

export default function Home() {
  const { content } = useApp();
  const catalogue = useCatalogue();
  return (
    <>
      <Seo description="Souvenirs, gifts and natural care for every kind of moment — speakers, home and kitchen pieces, gadgets, virgin coconut oil, skincare and haircare."
        jsonLd={{ '@context': 'https://schema.org', '@type': 'Store', name: 'LICHT Signature Souvenirs', slogan: 'Memorable Moments. Beautifully Preserved.' }} />
      <Hero hero={content.hero} catalogue={catalogue} />
      <FocusBand catalogue={catalogue} />
      <Collections categories={catalogue.categories} />
      <Bestsellers />
      <Spotlight />
      <Occasions data={content.occasions} />
      <HowItWorks />
      <CtaBand data={content.bulk} />
      <Testimonials />
      <Newsletter />
    </>
  );
}

/** Categories plus a summary of the live catalogue, for the counters. */
function useCatalogue() {
  const [state, setState] = useState({ categories: null, products: [], total: 0 });
  useEffect(() => {
    Promise.all([
      api('/api/categories').catch(() => []),
      api('/api/products?category=all&size=60').catch(() => ({ content: [], totalElements: 0 })),
    ]).then(([categories, page]) => setState({ categories, products: page.content || [], total: page.totalElements || 0 }));
  }, []);
  return state;
}

function useProduct(slug) {
  const [p, setP] = useState(null);
  useEffect(() => { api(`/api/products/${slug}`).then(setP).catch(() => setP(false)); }, [slug]);
  return p;
}

const spec = (p, label) => p?.specifications?.find((s) => s.label?.toLowerCase() === label)?.value;

/** Hairline bounding box with square handles, drawn over a product photo. */
function SpecFrame({ className = '' }) {
  return <span className={`spec-frame ${className}`} aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</span>;
}

/** Wrapper that adds `is-in` once on screen, which plays the frame and callout animations inside it. */
function InView({ as: Tag = 'div', className = '', children, ...rest }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  return <Tag ref={ref} className={`${className} ${inView ? 'is-in' : ''}`} {...rest}>{children}</Tag>;
}

/** Image that drifts slightly slower than the page while scrolling. */
function ParallaxImg({ className = '', speed = 0.08, ...rest }) {
  const ref = useRef(null);
  useParallax(ref, speed);
  return <img ref={ref} className={`parallax ${className}`} {...rest} />;
}

/** A label tied to the frame by an elbow line, like a technical drawing callout. */
function Callout({ title, text, className = '', side = 'left', light = true }) {
  const c = light ? 'text-white' : 'text-ink';
  const line = light ? 'bg-white/80' : 'bg-ink/70';
  return (
    <div className={`callout pointer-events-none absolute hidden w-48 sm:block ${className}`} aria-hidden="true">
      <p className={`font-display text-sm font-semibold uppercase tracking-tight ${c}`}>{title}</p>
      {text && <p className={`mt-1 font-mono text-[9.5px] uppercase leading-snug tracking-[0.08em] ${light ? 'text-white/70' : 'text-espresso-muted'}`}>{text}</p>}
      <span className={`callout-line mt-2 block h-px w-24 ${line} ${side === 'right' ? 'ml-auto' : ''}`} />
    </div>
  );
}

/* 01 — Hero: oversized grotesk type beside a product framed like a spec sheet. */
function Hero({ hero, catalogue }) {
  const h = hero || {};
  const p = useProduct(HERO_PRODUCT);
  const img = productImages(HERO_PRODUCT)[0];
  const [first, ...rest] = (h.headline || 'Memorable Moments. Beautifully Preserved.').split('. ');
  return (
    <section className="tech-grid relative overflow-hidden border-b border-espresso/10">
      <div className="container-site grid gap-12 pb-16 pt-10 lg:grid-cols-12 lg:gap-8 lg:pb-24 lg:pt-14">
        <div className="flex flex-col lg:col-span-6 xl:col-span-6">
          <div className="flex animate-fadeUp items-center gap-4">
            <span className="index-label max-w-[180px] leading-relaxed">{h.eyebrow || 'Souvenirs & personalised gifting'}</span>
            <span className="h-px flex-1 bg-espresso/25" />
            <span className="index-label">/ 01</span>
          </div>
          <h1 className="display-xl mt-10 text-balance" aria-label={h.headline || 'Memorable Moments. Beautifully Preserved.'}>
            <span className="line-mask" aria-hidden="true"><span style={{ animationDelay: '120ms' }}>{first}{rest.length ? '.' : ''}</span></span>
            {rest.length > 0 && <em className="line-mask" aria-hidden="true"><span style={{ animationDelay: '260ms' }}>{rest.join('. ')}</span></em>}
          </h1>
          <p className="lede mt-8 max-w-md animate-fadeUp [animation-delay:240ms]">{h.subheadline}</p>
          <div className="mt-10 flex animate-fadeUp flex-wrap items-center gap-6 [animation-delay:360ms]">
            <Link to="/shop" className="btn-dark">{h.primaryCta || 'Shop now'} <ArrowUpRight size={15} /></Link>
            <a href="#collections" className="group flex items-center gap-3 text-[13px] font-medium">
              <span className="arrow-dot border-espresso/40 group-hover:border-gold group-hover:bg-gold group-hover:text-white"><ArrowRight size={14} /></span>
              {h.secondaryCta || 'Explore the collections'}
            </a>
          </div>
          <div className="mt-auto flex flex-wrap gap-x-10 gap-y-4 border-t border-espresso/15 pt-6 max-lg:mt-14">
            <Meta value={catalogue.total || '—'} label="Products" />
            <Meta value={catalogue.categories?.length || '—'} label="Collections" />
            <Meta value={catalogue.products.length ? espees(Math.min(...catalogue.products.map((x) => Number(x.price)))) : '—'} sub={catalogue.products.length ? pounds(Math.min(...catalogue.products.map((x) => Number(x.price)))) : ''} label="Prices from" />
          </div>
        </div>

        <div className="relative lg:col-span-6 xl:col-span-6">
          <InView as={Link} to={`/product/${HERO_PRODUCT}`} className="group relative block aspect-[4/5] animate-fadeIn overflow-hidden bg-ink sm:aspect-[5/5]" aria-label={p?.name || 'Featured product'}>
            <ParallaxImg src={img} alt={p?.name || ''} fetchpriority="high" speed={0.06} className="absolute inset-0 h-full w-full object-cover opacity-90" />
            <div className="tech-grid-dark absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/20" />
            <SpecFrame className="left-[16%] top-[18%] h-[56%] w-[62%]" />
            {p && <Callout title={p.name} text={spec(p, 'size')} className="left-5 top-5" />}
            {p && <Callout title={spec(p, 'colour') || 'Finish'} text={p.shortDescription} side="right" className="bottom-24 right-5 text-right" />}
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 border-t border-white/15 p-5 text-white">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/60">Featured / {p?.categories?.[0]?.name || 'Collection'}</p>
                <p className="mt-1 font-display text-xl font-semibold uppercase tracking-tight">{p?.name || ''}</p>
              </div>
              {p && <Price value={p.price} align="end" espeeClassName="font-display text-xl font-semibold" poundClassName="font-mono text-xs text-white/75" />}
            </div>
          </InView>
          <div className="absolute -right-9 top-10 hidden flex-col items-center gap-3 2xl:flex" aria-hidden="true">
            <span className="index-label [writing-mode:vertical-rl]">Scroll for a closer look</span>
            <span className="h-16 w-px bg-espresso/30" />
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Meta({ value, sub, label }) {
  return (
    <div>
      <p className="font-display text-2xl font-semibold tabular-nums tracking-tight"><CountUp value={value} /></p>
      {sub && <p className="font-mono text-xs tabular-nums text-espresso-muted">{sub}</p>}
      <p className="index-label mt-1">{label}</p>
    </div>
  );
}

/* 02 — Dark focus band with live catalogue figures. */
function FocusBand({ catalogue }) {
  const units = catalogue.products.reduce((n, p) => n + (Number(p.stock) || 0), 0);
  const ready = catalogue.products.filter((p) => p.inStock).length;
  const img = productImages('tube-speaker-with-strap')[1] || productImages('tube-speaker-with-strap')[0];
  const stats = [
    [catalogue.total || '—', 'Products in the range'],
    [catalogue.categories?.length || '—', 'Collections'],
    [ready || '—', 'In stock now'],
    [units || '—', 'Units ready to ship'],
  ];
  return (
    <section className="bg-ink text-white">
      <div className="grid lg:grid-cols-12">
        <Reveal className="flex flex-col justify-between gap-10 px-5 py-16 sm:px-8 lg:col-span-4 lg:px-12 lg:py-20">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50"><span className="text-gold">/ 02</span>&nbsp;&nbsp;Our focus</p>
            <h2 className="display-lg mt-6">Chosen in<br />every detail</h2>
            <p className="mt-6 max-w-xs text-[15px] leading-relaxed text-white/65">Everyday objects worth keeping. Every product is photographed as it is — no stock imagery, no guesswork.</p>
          </div>
          <Link to="/about" className="group inline-flex items-center gap-3 text-[13px] font-medium">Our approach <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" /></Link>
        </Reveal>
        <InView className="relative min-h-[320px] overflow-hidden lg:col-span-5">
          <ParallaxImg src={img} alt="" aria-hidden="true" loading="lazy" speed={0.1} className="absolute inset-0 h-full w-full object-cover opacity-80 grayscale-[35%]" />
          <div className="tech-grid-dark absolute inset-0 bg-gradient-to-r from-ink/40 to-transparent" />
          <SpecFrame className="left-[18%] top-[20%] h-[55%] w-[58%]" />
          <span className="absolute bottom-5 left-5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/60">Tube speaker / 23 × 9.6 × 9.6 cm</span>
        </InView>
        <div className="grid grid-cols-2 border-white/10 lg:col-span-3 lg:grid-cols-1 lg:border-l">
          {stats.map(([v, l], i) => (
            <Reveal key={l} delay={i * 80} className="flex flex-col justify-center border-b border-white/10 px-6 py-8 lg:px-10">
              <p className="font-display text-4xl font-medium tabular-nums tracking-tight"><CountUp value={v} /></p>
              <p className="mt-1 text-[13px] text-white/55">{l}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 03 — Collections as numbered spec cards. */
function Collections({ categories }) {
  const cats = (categories || []).filter((c) => c.featured);
  return (
    <section id="collections" className="scroll-mt-24 py-20 lg:py-28">
      <div className="container-site grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <span className="eyebrow">03 &nbsp; Collections</span>
          <h2 className="display-lg mt-6">Souvenirs for every kind of moment</h2>
          <p className="lede mt-6 max-w-sm">From a speaker for the road to natural skincare and haircare essentials — gifts people actually use, and keep.</p>
          <Link to="/shop" className="btn-outline mt-9">View all products <ArrowUpRight size={15} /></Link>
        </Reveal>
        <div className="lg:col-span-8">
          {!categories ? <div className="flex justify-center py-20"><Spinner /></div> : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {cats.map((c, i) => (
                <Reveal key={c.id} delay={i * 70} className={i === 0 ? 'col-span-2 md:col-span-1 md:row-span-2' : ''}>
                  <Link to={`/shop/${c.slug}`} className="group relative flex h-full min-h-[260px] flex-col overflow-hidden bg-linen p-5 transition-colors hover:bg-white">
                    <div className="flex items-start justify-between">
                      <span className="index-label">0{i + 1}</span>
                      <Plus size={18} strokeWidth={1.4} className="transition-transform duration-500 group-hover:rotate-90" />
                    </div>
                    <h3 className="mt-4 max-w-[12ch] font-display text-xl font-semibold uppercase leading-[1.05] tracking-tight sm:text-2xl">{c.name}</h3>
                    <p className="mt-2 line-clamp-2 text-[13px] leading-snug text-espresso-muted">{c.description}</p>
                    <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                      <span className="arrow-dot border-ink/40 group-hover:border-gold group-hover:bg-gold group-hover:text-white"><ArrowRight size={14} /></span>
                      <Img src={resolveCategoryImage(c.imageUrl, c.slug)} fallback={getCategoryFallback(c.slug)} alt=""
                        className={`bg-transparent ${i === 0 ? 'h-56 w-full max-w-[260px] md:h-72' : 'h-28 w-28 sm:h-32 sm:w-32'}`}
                        imgClassName="!object-contain object-right-bottom mix-blend-multiply transition-transform duration-700 ease-silk group-hover:scale-105" />
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* 04 — Bestsellers from the product database. */
function Bestsellers() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    api('/api/products?category=bestsellers&sort=popular&size=8').then((r) => setProducts(r.content)).catch(() => setError(true));
  }, []);
  return (
    <section className="border-t border-espresso/10 bg-champagne/50 py-20 lg:py-28">
      <div className="container-site">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <span className="eyebrow">04 &nbsp; Bestsellers</span>
            <h2 className="display-lg mt-6">Most chosen</h2>
          </Reveal>
          <Link to="/shop/bestsellers" className="btn-outline shrink-0">View all <ArrowUpRight size={15} /></Link>
        </div>
        {error && <p className="mt-12 text-espresso-muted">The collection could not be loaded right now. Please refresh to try again.</p>}
        {!products && !error && <div className="flex justify-center py-20"><Spinner /></div>}
        {products && (
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
            {products.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 70}><ProductCard product={p} /></Reveal>)}
          </div>
        )}
      </div>
    </section>
  );
}

/* 05 — Product poster: one product, annotated like a launch sheet. */
function Spotlight() {
  const p = useProduct(SPOTLIGHT_PRODUCT);
  if (p === false) return null;
  const img = productImages(SPOTLIGHT_PRODUCT)[0];
  return (
    <section className="relative overflow-hidden bg-[#1b2228] text-white">
      <ParallaxImg src={img} alt="" aria-hidden="true" loading="lazy" speed={0.12} className="absolute inset-0 h-full w-full object-cover opacity-40 blur-2xl" />
      <div className="tech-grid-dark absolute inset-0 bg-gradient-to-b from-[#1b2228]/40 via-[#1b2228]/30 to-ink/90" />
      <div className="container-site relative py-16 lg:py-24">
        <div className="flex justify-between font-display text-sm font-medium uppercase tracking-tight text-white/85"><span>Louder</span><span>Lighter</span></div>
        <InView className="relative mx-auto mt-10 max-w-3xl">
          <Link to={`/product/${SPOTLIGHT_PRODUCT}`} className="relative mx-auto block aspect-[4/3] w-full max-w-xl" aria-label={p?.name || 'Featured product'}>
            <img src={img} alt={p?.name || ''} loading="lazy" className="h-full w-full object-cover shadow-2xl" />
            <SpecFrame className="inset-[8%]" />
          </Link>
          {p && <Callout title={spec(p, 'size') || 'Size'} text={p.categories?.[0]?.name} className="-left-4 top-4 lg:-left-24" />}
          {p && <Callout title={spec(p, 'colour') || 'Finish'} text="Ready to ship" side="right" className="-right-4 bottom-10 text-right lg:-right-24" />}
        </InView>
        <div className="mt-14 border-t border-white/30">
          <div className="grid border-b border-white/30 sm:grid-cols-[1.6fr_1fr]">
            <div className="py-5 sm:border-r sm:border-white/30 sm:pr-6">
              <p className="font-display text-2xl font-medium uppercase tracking-tight">LICHT</p>
              <p className="font-display text-4xl font-semibold uppercase leading-[0.95] tracking-[-0.03em] sm:text-6xl">{p?.name || ''}</p>
            </div>
            <div className="flex flex-col justify-end py-5 sm:items-end sm:pl-6">
              <p className="font-display text-2xl font-medium uppercase tracking-tight">Price</p>
              {p ? <Price value={p.price} align="end" espeeClassName="font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl" poundClassName="font-mono text-base text-white/75 sm:text-xl" /> : null}
            </div>
          </div>
          <div className="grid gap-6 border-b border-white/30 py-6 text-[13px] uppercase leading-snug sm:grid-cols-2">
            <p className="grid grid-cols-[96px_1fr] gap-3"><b className="font-semibold">Discover :</b><span className="text-white/80">{p?.shortDescription}</span></p>
            <p className="grid grid-cols-[96px_1fr] gap-3"><b className="font-semibold">Details :</b><span className="text-white/80">{p?.description}</span></p>
          </div>
          <div className="flex items-center justify-between pt-5">
            <span className="font-display text-sm font-medium uppercase tracking-tight text-white/85">Better</span>
            <Link to={`/product/${SPOTLIGHT_PRODUCT}`} className="btn-light">View product <ArrowUpRight size={15} /></Link>
            <span className="font-display text-sm font-medium uppercase tracking-tight text-white/85">Bolder</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 06 — Occasions: a horizontal strip of numbered frames. */
function Occasions({ data }) {
  const items = data?.items || [];
  if (!items.length) return null;
  return (
    <section className="py-20 lg:py-28">
      <div className="container-site flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <Reveal>
          <span className="eyebrow">06 &nbsp; Events & occasions</span>
          <h2 className="display-lg mt-6">For the moments <em className="block">worth keeping</em></h2>
        </Reveal>
        <Link to="/occasions" className="btn-outline shrink-0">All occasions <ArrowUpRight size={15} /></Link>
      </div>
      <div className="scrollbar-none mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:px-8 lg:px-12">
        {items.map((o, i) => (
          <Link key={o.slug} to={`/shop/${o.category}`} className="group relative w-[72vw] max-w-[300px] shrink-0 snap-start bg-linen sm:w-[280px]">
            <Img src={occasionImage(o.slug)} alt={o.title} className="aspect-[3/4]" imgClassName="transition-transform duration-[1400ms] ease-silk group-hover:scale-105" />
            <div className="flex items-center justify-between gap-3 border-t border-espresso/10 p-4">
              <div>
                <span className="index-label">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-1 font-display text-lg font-semibold uppercase leading-tight tracking-tight">{o.title}</h3>
              </div>
              <span className="arrow-dot border-ink/30 group-hover:border-gold group-hover:bg-gold group-hover:text-white"><ArrowRight size={14} /></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* 07 — How it works. */
const STEPS = [
  ['Choose', 'Browse the collections and pick your products.'],
  ['Personalise', 'Add names, dates, logos or a message where offered.'],
  ['Confirm', 'Review the order and pay securely.'],
  ['Receive', 'Packed with care and delivered to your door.'],
];
function HowItWorks() {
  return (
    <section className="border-t border-espresso/10 py-20 lg:py-24">
      <div className="container-site">
        <Reveal>
          <span className="eyebrow">07 &nbsp; How it works</span>
          <h2 className="display-lg mt-6">Four simple steps</h2>
        </Reveal>
        <ol className="mt-12 grid border-t border-espresso/15 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <Reveal as="li" key={t} delay={i * 90} className="border-b border-espresso/15 py-8 sm:pr-8 lg:border-b-0 lg:[&:not(:first-child)]:border-l lg:[&:not(:first-child)]:pl-8">
              <span className="font-mono text-sm text-gold">0{i + 1}</span>
              <h3 className="mt-6 font-display text-2xl font-semibold uppercase tracking-tight">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-espresso-muted">{d}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* 08 — Bulk & corporate call to action with an angled orange panel. */
function CtaBand({ data }) {
  const d = data || {};
  return (
    <section className="relative overflow-hidden bg-linen">
      <div className="grid lg:grid-cols-2">
        <div className="container-site py-16 lg:py-24 lg:pr-0">
          <Reveal className="max-w-lg">
            <span className="eyebrow">08 &nbsp; Bulk & corporate</span>
            <h2 className="display-lg mt-6">Events. Teams. <em className="block">Gifting at scale.</em></h2>
            <p className="lede mt-6">{d.body || 'Weddings, launches and client gifting — consistent products at any quantity, with tiered pricing and one point of contact.'}</p>
            <div className="mt-8 flex flex-wrap gap-2">
              {(d.tiers || ['20', '50', '100', '500+']).map((t) => (
                <span key={t} className="border border-espresso/20 px-4 py-2 font-mono text-xs">{t} pcs</span>
              ))}
            </div>
            <Link to="/corporate" className="btn-outline mt-9">Corporate gifting <ArrowUpRight size={15} /></Link>
          </Reveal>
        </div>
        <Link to="/bulk-orders#quote" className="group clip-cta relative flex min-h-[300px] flex-col justify-between bg-gold p-8 text-white transition-colors hover:bg-gold-deep max-lg:[clip-path:none] sm:p-12 lg:pl-[18%]">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/80">Request a quote</span>
          <div className="flex items-end justify-between gap-6">
            <p className="font-display text-4xl font-semibold uppercase leading-[0.95] tracking-[-0.03em] sm:text-5xl lg:text-6xl">Let's make<br />it memorable</p>
            <span className="arrow-dot h-14 w-14 border-white/70 group-hover:bg-white group-hover:text-gold"><ArrowRight size={20} /></span>
          </div>
        </Link>
      </div>
    </section>
  );
}

/* 09 — Testimonials carousel. */
function Testimonials() {
  const [items, setItems] = useState([]);
  const [i, setI] = useState(0);
  useEffect(() => { api('/api/testimonials').then(setItems).catch(() => {}); }, []);
  useEffect(() => {
    if (items.length < 2) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % items.length), 7000);
    return () => clearInterval(t);
  }, [items.length]);
  if (!items.length) return null;
  const t = items[i];
  return (
    <section className="border-t border-espresso/10 py-20 lg:py-28">
      <div className="container-site grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <span className="eyebrow">09 &nbsp; Kind words</span>
          {items.length > 1 && (
            <div className="mt-10 flex items-center gap-3">
              <button onClick={() => setI((i - 1 + items.length) % items.length)} aria-label="Previous testimonial" className="arrow-dot h-11 w-11 border-ink/30 hover:border-ink hover:bg-ink hover:text-white"><ArrowLeft size={16} /></button>
              <button onClick={() => setI((i + 1) % items.length)} aria-label="Next testimonial" className="arrow-dot h-11 w-11 border-ink/30 hover:border-ink hover:bg-ink hover:text-white"><ArrowRight size={16} /></button>
              <span className="index-label ml-3">{String(i + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
            </div>
          )}
        </div>
        <div key={t.id} className="animate-fadeIn lg:col-span-8">
          <Stars value={t.rating} className="text-base" />
          <blockquote className="mt-5 font-display text-2xl font-medium leading-snug tracking-tight text-balance sm:text-4xl">“{t.quote}”</blockquote>
          <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.14em]">{t.authorName}{t.occasion && <span className="text-espresso-muted"> — {t.occasion}</span>}</p>
          {t.placeholder && <p className="mt-2 font-mono text-[10px] uppercase tracking-wide text-gold">Placeholder testimonial</p>}
        </div>
      </div>
    </section>
  );
}

/* 10 — Newsletter. */
function Newsletter() {
  return (
    <section className="tech-grid border-t border-espresso/10 py-20 lg:py-24">
      <Reveal className="container-site grid items-end gap-8 lg:grid-cols-2">
        <div>
          <span className="eyebrow">10 &nbsp; Newsletter</span>
          <h2 className="display-lg mt-6">New arrivals, <em className="block">first.</em></h2>
        </div>
        <div>
          <p className="lede">New collections, gifting ideas and the occasional private offer. Never more than once a month.</p>
          <div className="mt-6 w-full"><NewsletterForm dark={false} /></div>
        </div>
      </Reveal>
    </section>
  );
}
