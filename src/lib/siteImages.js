/**
 * Pictures for the storefront's content sections (hero, occasions, gift boxes, Instagram grid,
 * corporate / personalised / bulk banners). Like product pictures, they live in the frontend: image URLs in
 * the database's site-content blocks are ignored.
 *
 * To replace one, drop a file into src/assets/site/ named after its key, e.g. hero.jpg,
 * occasion-weddings.jpg, gift-box-the-wedding-box.jpg, instagram-3.jpg, corporate.jpg. A file there always
 * wins; otherwise the section reuses the matching product or category photo below.
 */
import { DEFAULT_IMAGE, productImage, productImages, slugify } from './images';

const files = import.meta.glob('../assets/site/*.{png,jpg,jpeg,webp,avif,svg}', { eager: true, query: '?url', import: 'default' });
const SITE = new Map(Object.entries(files).map(([path, url]) => [path.split('/').pop().replace(/\.[^.]+$/, ''), url]));

const keepsakeBox = productImages('the-signature-keepsake-box');

const DEFAULTS = {
  hero: keepsakeBox[0],
  // Products from the current catalogue. Their photos are square, so the pages show them in square frames.
  'occasion-weddings': productImage('water-bottle-with-pearls'),
  'occasion-birthdays': productImage('sparkling-hand-fan'),
  'occasion-anniversaries': productImage('aroma-diffuser'),
  'occasion-baby-showers': productImage('kids-digital-camera'),
  'occasion-christenings': productImage('sparkling-water-bottle'),
  'occasion-graduations': productImage('stick-on-power-bank'),
  'occasion-corporate-events': productImage('phone-holder'),
  'occasion-celebrations': productImage('portable-bluetooth-speaker'),
  'gift-box-the-signature-box': productImage('aroma-diffuser'),
  'gift-box-the-celebration-box': productImage('sparkling-hand-fan'),
  'gift-box-the-wedding-box': productImage('water-bottle-with-pearls'),
  'gift-box-the-corporate-box': productImage('usb-car-charger'),
  'gift-box-the-luxury-box': productImage('sparkling-water-bottle'),
  'instagram-1': productImage('personalised-soy-candle'),
  'instagram-2': productImage('hand-thrown-keepsake-cups'),
  'instagram-3': productImage('initial-pendant-necklace'),
  'instagram-5': productImage('artisan-chocolate-favour-box'),
  'instagram-6': productImage('portable-bluetooth-speaker'),
  'instagram-7': productImage('canvas-event-tote'),
  'instagram-8': productImage('pressed-bloom-keepsake-frame'),
  corporate: productImage('stick-on-power-bank'),
  personalised: productImage('phone-holder'),
  bulk: productImage('usb-car-charger'),
};

/** Picture for a content-section key (see the file comment). Never empty. */
export function siteImage(key) {
  if (SITE.has(key)) return SITE.get(key);
  const d = DEFAULTS[key];
  if (d && SITE.has(d)) return SITE.get(d); // points at another file in assets/site
  return d || DEFAULT_IMAGE;
}

export const occasionImage = (slug) => siteImage(`occasion-${slug}`);
export const giftBoxImage = (title) => siteImage(`gift-box-${slugify(title)}`);
export const instagramImages = (count = 8) => Array.from({ length: count }, (_, i) => siteImage(`instagram-${i + 1}`));
