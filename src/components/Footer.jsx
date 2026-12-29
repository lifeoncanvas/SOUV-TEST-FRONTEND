import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import { Logo } from './Header';
import { Ornament, Spinner } from './ui';

const COLUMNS = [
  { title: 'Shop', links: [['All Products', '/shop'], ['Audio', '/shop/audio'], ['Home & Kitchen', '/shop/home-kitchen'], ['Phone & Car', '/shop/phone-car'], ['Gadgets & Lifestyle', '/shop/gadgets-lifestyle'], ['Virgin Coconut Oil', '/shop/virgin-coconut-oil'], ['Skincare Essentials', '/shop/skincare-essentials'], ['Haircare Collection', '/shop/haircare-collection'], ['New Arrivals', '/shop/new-arrivals']] },
  { title: 'Information', links: [['About Us', '/about'], ['Events & Occasions', '/occasions'], ['FAQ', '/faq'], ['Track an Order', '/track-order'], ['Contact Us', '/contact']] },
  { title: 'Business', links: [['Corporate Gifts', '/corporate'], ['Bulk & Event Orders', '/bulk-orders'], ['Request a Quote', '/bulk-orders#quote'], ['Custom Commissions', '/personalised#custom']] },
];

export function NewsletterForm({ dark = true }) {
  const { notify } = useApp();
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) { setError('Please enter a valid email address.'); return; }
    setState('busy'); setError('');
    try {
      const r = await api('/api/newsletter', { method: 'POST', body: { email } });
      setState('done'); setEmail(''); notify(r.message);
    } catch (err) { setState('idle'); setError(err.message); }
  };
  if (state === 'done') return <p className={`font-display text-xl font-semibold uppercase tracking-tight ${dark ? 'text-white' : ''}`}>Thank you — a little letter will find you soon.</p>;
  return (
    <form onSubmit={submit} noValidate className="w-full">
      <div className={`flex items-center border-b ${dark ? 'border-ivory/30' : 'border-espresso/30'}`}>
        <label htmlFor={`nl-${dark}`} className="sr-only">Email address</label>
        <input id={`nl-${dark}`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address"
          className={`w-full border-0 bg-transparent px-0 py-3 text-sm focus:outline-none focus:ring-0 ${dark ? 'text-ivory placeholder:text-ivory/50' : 'placeholder:text-espresso-muted'}`} />
        <button disabled={state === 'busy'} className={`shrink-0 py-3 pl-4 text-[11px] font-medium uppercase tracking-wide2 ${dark ? 'text-gold hover:text-white' : 'text-gold-deep hover:text-espresso'}`}>
          {state === 'busy' ? <Spinner /> : 'Subscribe'}
        </button>
      </div>
      {error && <p className={`mt-2 text-xs ${dark ? 'text-red-200' : 'text-red-800'}`}>{error}</p>}
    </form>
  );
}

export default function Footer() {
  const { content } = useApp();
  const c = content?.contact || {};
  const email = c.email && !c.email.includes('.example') ? c.email : null;
  const phone = '07831 082965';

  return (
    <footer className="bg-ink text-white/70">
      <div className="container-site grid gap-10 py-14 lg:grid-cols-[1.3fr_2fr]">
        <div className="max-w-sm">
          <Logo light markClassName="h-16" />
          <p className="mt-6 font-display text-3xl font-semibold uppercase leading-[0.95] tracking-tight text-white">Every moment deserves <span className="text-white/45">a signature.</span></p>
          <p className="mt-6 text-sm leading-relaxed">Letters on new collections, studio notes and occasional private offers.</p>
          <div className="mt-4"><NewsletterForm /></div>
        </div>
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="mb-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-gold">{col.title}</h3>
              <ul className="space-y-2 text-sm">
                {col.links.map(([label, to]) => <li key={to}><Link to={to} className="transition-colors hover:text-white">{label}</Link></li>)}
              </ul>
            </div>
          ))}
          <div className="col-span-2 sm:col-span-1">
            <h3 className="mb-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-gold">Contact</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex gap-2">
                <Phone size={15} className="mt-0.5 shrink-0 text-gold-soft" />
                <a href="tel:07831082965" className="hover:text-white">07831 082965</a>
              </li>
              {email && (
                <li className="flex gap-2">
                  <Mail size={15} className="mt-0.5 shrink-0 text-gold-soft" />
                  <a href={`mailto:${email}`} className="break-all hover:text-white">{email}</a>
                </li>
              )}
              <li className="pt-1">
                <Link to="/contact" className="transition-colors hover:text-white">Contact Us</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <Ornament className="opacity-60" />
      <div className="container-site flex flex-col gap-5 py-8 text-xs text-champagne/60 md:flex-row md:items-center md:justify-between">
        <p>© {new Date().getFullYear()} LICHT Signature Souvenirs. All rights reserved. <span className="text-champagne/40">·</span> <span className="font-mono uppercase tracking-[0.14em] text-gold-soft">BROUGHT TO YOU BY LOVEWORLD.</span></p>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/admin" className="hover:text-white">Admin Portal</Link>
          <span className="text-champagne/40">·</span>
          <Link to="/policies/privacy" className="hover:text-white">Privacy Policy</Link>
          <span className="text-champagne/40">-</span>
          <Link to="/policies/terms" className="hover:text-white">Terms and Conditions</Link>
        </div>
      </div>
    </footer>
  );
}
