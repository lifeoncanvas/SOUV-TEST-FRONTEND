import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import PageHero from '../components/PageHero';
import { Img, Ornament, Reveal, Seo } from '../components/ui';
import { productImage } from '../lib/images';

/* Our own products, shown on this page. Change the slugs to feature others. */
const HERO_IMAGE = productImage('water-bottle-with-pearls');

/* Shown until a real story is saved under Admin → Site content → About Us (body2). */
const DEFAULT_STORY = "From sparkling water bottles and hand fans to speakers, aroma diffusers and everyday gadgets, our collection is full of gifts people can use and enjoy. Whether it's a birthday, a wedding or a thank-you to your team, we'll help you find something worth remembering.";

const VALUES = [
  ['Intention', 'Every piece is chosen for the moment it will hold, not to fill a shelf.'],
  ['Craft', 'We work with makers who care about material, finish and longevity.'],
  ['Presentation', 'The unwrapping is part of the gift. We treat it that way.'],
];

export default function About() {
  const { content } = useApp();
  const a = content.about || {};
  const story = a.body2 && !/^\s*placeholder/i.test(a.body2) ? a.body2 : DEFAULT_STORY;
  return (
    <>
      <Seo title="About Us" description={a.body?.slice(0, 155)} image={HERO_IMAGE} />
      <PageHero eyebrow="Our Story" title={a.heading || "More Than a Gift. It's a Memory."} text={a.body} image={HERO_IMAGE} imageAlt="LICHT gold water bottle with a pearl strap, beside its box" />
      <section className="container-site grid items-center gap-12 py-24 lg:grid-cols-2 lg:py-32">
        <Reveal className="grid grid-cols-2 gap-4">
          <Img src={productImage('sparkling-water-bottle')} alt="Sparkling Water Bottle in pink" className="aspect-square" />
          <Img src={productImage('sparkling-hand-fan')} alt="Sparkling Hand Fan beside its box" className="mt-16 aspect-square" />
        </Reveal>
        <Reveal>
          <span className="eyebrow">Every Moment Deserves a Signature</span>
          <h2 className="display-md mt-4">Designed with intention, finished by hand.</h2>
          <p className="lede mt-6">{story}</p>
          <Link to="/shop" className="btn-dark mt-10">Discover the collection</Link>
        </Reveal>
      </section>
      <section className="bg-cocoa py-24 text-champagne">
        <div className="container-site">
          <Ornament />
          <div className="mt-12 grid gap-12 md:grid-cols-3">
            {VALUES.map(([t, d], i) => (
              <Reveal key={t} delay={i * 100} className="text-center">
                <h3 className="font-display text-3xl italic text-ivory">{t}</h3>
                <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
