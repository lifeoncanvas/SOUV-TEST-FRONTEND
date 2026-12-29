let currency = 'GBP';
let locale = 'en-GB';
let gbpPerEspee = 1 / 0.9;

export function configureStore(store) {
  if (store?.currency) currency = store.currency;
  if (store?.locale) locale = store.locale;
  const rate = Number(store?.gbpPerEspee);
  if (Number.isFinite(rate) && rate > 0) gbpPerEspee = rate;
}

export function espees(value) {
  const n = Number(value ?? 0);
  return `${n.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ESP`;
}

export function pounds(value) {
  const n = Number(value ?? 0) * gbpPerEspee;
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'GBP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
  } catch {
    return `£${n.toFixed(2)}`;
  }
}

export function money(value) {
  const n = Number(value ?? 0);
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: n % 1 === 0 ? 0 : 2 }).format(n);
  } catch {
    return n.toFixed(2);
  }
}

export function date(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
}

export const titleCase = (s) => (s || '').toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export const PERSONALISATION_LABELS = {
  name: 'Name', initials: 'Initials', date: 'Date', message: 'Message',
  logoUrl: 'Logo', eventDetails: 'Event details', instructions: 'Special instructions',
};

export const currencyCode = () => currency;
export const espeeRate = () => gbpPerEspee;
