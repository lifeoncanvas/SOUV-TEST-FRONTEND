import { Img } from './ui';

/** Editorial page header: text beside a square image, both kept inside the page's content width; text only when there is no image. */
export default function PageHero({ eyebrow, title, text, image, imageAlt = '', children }) {
  if (!image) {
    return (
      <section className="tech-grid border-b border-espresso/10">
        <div className="container-site py-16 sm:py-24">
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1 className="display-xl mt-6 max-w-5xl text-balance">{title}</h1>
          {text && <p className="lede mt-6 max-w-xl">{text}</p>}
          {children}
        </div>
      </section>
    );
  }
  return (
    <section className="tech-grid border-b border-espresso/10">
      <div className="container-site grid items-center gap-10 py-12 lg:grid-cols-[1fr_auto] lg:gap-16 lg:py-14">
        <div className="max-w-lg animate-fadeUp">
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1 className="display-lg mt-6 text-balance">{title}</h1>
          {text && <p className="lede mt-6">{text}</p>}
          {children}
        </div>
        <Img src={image} alt={imageAlt} eager className="aspect-square w-full lg:w-[min(46vw,620px)]" />
      </div>
    </section>
  );
}
