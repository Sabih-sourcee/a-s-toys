import React from 'react';
import { ArrowRight, Banknote, MapPin, MessageCircle } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { LANDINGS, LandingPage as Landing, landingProducts, pricesCheckedLabel } from '../data/landings';
import { categorySummaries, findProduct, rupees } from '../lib/money';
import { productPhotoAlt } from '../lib/seo';
import { config } from '../config';
import { WhatsAppLink } from './WhatsAppLink';

function CatalogPriceTable({
  slugs,
  onOpenProduct,
}: {
  slugs: string[];
  onOpenProduct: (slug: string) => void;
}) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-sm border border-[#DCD7CC]">
        <caption className="text-left text-xs text-[#5A6270] mb-2">A &amp; S Toys prices from the catalog</caption>
        <thead className="bg-[#EDE8DD]">
          <tr>
            <th className="text-left p-2 font-headline">Product</th>
            <th className="text-left p-2 font-headline">Price</th>
            <th className="text-left p-2 font-headline">Page</th>
          </tr>
        </thead>
        <tbody>
          {slugs.map((slug) => {
            const product = findProduct(slug);
            return (
              <tr key={slug}>
                <td className="p-2 border-t border-[#DCD7CC]">{product.title}</td>
                <td className="p-2 border-t border-[#DCD7CC]">{rupees(product.price)}</td>
                <td className="p-2 border-t border-[#DCD7CC]">
                  <a
                    href={`/products/${product.slug}`}
                    onClick={(event) => {
                      event.preventDefault();
                      onOpenProduct(product.slug);
                    }}
                    className="font-headline font-bold text-[#0F3D9C] hover:text-[#E84A27]"
                  >
                    View
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

interface LandingPageProps {
  page: Landing;
  onOpenProduct: (slug: string) => void;
  onOpen?: (path: string) => void;
}

function openLink(event: React.MouseEvent<HTMLAnchorElement>, path: string, onOpen?: (path: string) => void) {
  if (!onOpen) return;
  event.preventDefault();
  onOpen(path);
}

export const LandingPage: React.FC<LandingPageProps> = ({ page, onOpenProduct, onOpen }) => {
  const products = landingProducts(page);
  const crumbs = page.breadcrumb ?? [
    { name: 'Home', path: '/' },
    { name: page.h1, path: page.path },
  ];
  const related = (page.related ?? [])
    .map((path) => LANDINGS.find((item) => item.path === path))
    .filter((item): item is Landing => Boolean(item));

  return (
    <article className="max-w-3xl mx-auto min-w-0 px-4 sm:px-6 py-10 sm:py-14">
      <nav className="text-xs text-[#5A6270] mb-4" aria-label="Breadcrumb">
        {crumbs.map((crumb, index) => (
          <span key={crumb.path}>
            {index > 0 ? ' / ' : ''}
            <a href={crumb.path} onClick={(event) => openLink(event, crumb.path, onOpen)} className="hover:text-[#E84A27]">
              {crumb.name}
            </a>
          </span>
        ))}
      </nav>
      <h1 className="font-headline text-3xl sm:text-4xl font-extrabold text-[#182232] tracking-[-0.03em]">
        {page.h1}
      </h1>
      {page.leadPriceTable ? <CatalogPriceTable slugs={page.leadPriceTable} onOpenProduct={onOpenProduct} /> : null}
      {page.intro ? (
        <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#211F1C]">{page.intro}</p>
      ) : null}
      {page.updated ? (
        <p className="mt-2 text-xs font-mono uppercase tracking-[0.05em] text-[#5A6270]">{pricesCheckedLabel(page.updated)}</p>
      ) : null}
      {page.paragraphs.length > 0 ? (
        <div className="mt-6 space-y-4 text-sm sm:text-base leading-relaxed text-[#211F1C]">
          {page.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 48)}>{paragraph}</p>
          ))}
        </div>
      ) : null}
      {page.sections?.map((section) => (
        <section key={section.heading} className="mt-10">
          <h2 className="font-headline text-2xl font-bold text-[#182232]">{section.heading}</h2>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="mt-3 text-sm sm:text-base leading-relaxed text-[#211F1C]">{paragraph}</p>
          ))}
          {section.list ? (
            <ul className="mt-3 list-disc pl-5 space-y-1 text-sm leading-relaxed">
              {section.list.map((item) => <li key={item}>{item}</li>)}
            </ul>
          ) : null}
          {section.table ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm border border-[#DCD7CC]">
                <caption className="text-left text-xs text-[#5A6270] mb-2">{section.table.caption}</caption>
                <thead className="bg-[#EDE8DD]">
                  <tr>
                    {section.table.columns.map((column) => (
                      <th key={column} className="text-left p-2 font-headline">{column}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {section.table.rows.map((row) => (
                    <tr key={row.join('|')}>
                      {row.map((cell) => (
                        <td key={cell} className="p-2 border-t border-[#DCD7CC] align-top">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {section.priceTable ? (
            <CatalogPriceTable slugs={section.priceTable} onOpenProduct={onOpenProduct} />
          ) : null}
          {section.productSlugs?.map((slug) => {
            const product = findProduct(slug);
            return (
              <figure key={slug} className="mt-4 flex gap-3 items-center">
                <img src={product.image} alt={productPhotoAlt(product, 0)} className="w-20 h-20 object-contain bg-[#F4EFE6] rounded" />
                <figcaption className="text-sm">
                  <a
                    href={`/products/${product.slug}`}
                    onClick={(event) => {
                      event.preventDefault();
                      onOpenProduct(product.slug);
                    }}
                    className="font-headline font-bold text-[#0F3D9C] hover:text-[#E84A27]"
                  >
                    {product.title}
                  </a>
                  <span className="block text-[#211F1C]">{rupees(product.price)}</span>
                </figcaption>
              </figure>
            );
          })}
          {section.categoryCards ? (
            <div className="mt-4 grid sm:grid-cols-2 gap-3">
              {categorySummaries().map((card) => (
                <a
                  key={card.href}
                  href={card.href}
                  onClick={(event) => openLink(event, card.href, onOpen)}
                  className="border border-[#DCD7CC] rounded-[6px] p-3 hover:border-[#182232]"
                >
                  <span className="block font-headline font-bold text-[#182232]">{card.name}</span>
                  <span className="block text-sm text-[#5A6270] mt-1">{card.count} {card.count === 1 ? 'toy' : 'toys'}, from {rupees(card.cheapest)}</span>
                </a>
              ))}
            </div>
          ) : null}
          {section.links ? (
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {section.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} onClick={(event) => openLink(event, link.href, link.href.startsWith('/products/') ? (ePath) => onOpenProduct(ePath.replace('/products/', '')) : onOpen)} className="text-[#0F3D9C] hover:text-[#E84A27]">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
      <h2 className="font-headline text-2xl font-bold text-[#182232] mt-10">Questions</h2>
      <div className="mt-4 space-y-4">
        {page.faqs.map((faq) => (
          <section key={faq.question}>
            <h3 className="font-headline text-base font-bold text-[#182232]">{faq.question}</h3>
            <p className="mt-1 text-sm leading-relaxed text-[#211F1C]">{faq.answer}</p>
          </section>
        ))}
      </div>
      {related.length > 0 ? (
        <section className="mt-10">
          <h2 className="font-headline text-2xl font-bold text-[#182232]">Related guides</h2>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {related.map((item) => (
              <li key={item.path}>
                <a href={item.path} onClick={(event) => openLink(event, item.path, onOpen)} className="text-[#0F3D9C] hover:text-[#E84A27]">
                  {item.navLabel}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <h2 className="font-headline text-2xl font-bold text-[#182232] mt-10">Toys on this page</h2>
      <ul className="mt-4 space-y-2">
        {products.map((product) => (
          <li key={product.slug}>
            <a
              href={`/products/${product.slug}`}
              onClick={(event) => {
                event.preventDefault();
                onOpenProduct(product.slug);
              }}
              className="font-headline font-bold text-[#0F3D9C] hover:text-[#E84A27]"
            >
              {product.title}
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
};

const FEATURED_GUIDES = [
  { href: '/kids-mic-speaker-price-pakistan', label: 'Kids mic and speaker price in Pakistan' },
  { href: '/toys-for-kids-pakistan', label: 'See the full range we sell in Pakistan' },
] as const;

function GuideChip({
  href,
  label,
  onOpen,
}: {
  href: string;
  label: string;
  onOpen: (path: string) => void;
}) {
  return (
    <a
      href={href}
      onClick={(event) => openLink(event, href, onOpen)}
      className="flex h-full min-h-[44px] cursor-pointer items-center rounded-[6px] border-[1.5px] border-[#182232] bg-[#EDE8DD] px-3 py-2 font-headline text-sm font-bold leading-snug text-[#182232] break-words hover:text-[#E84A27]"
    >
      {label}
    </a>
  );
}

function GuideChipGrid({
  pages,
  onOpen,
}: {
  pages: { path: string; navLabel: string }[];
  onOpen: (path: string) => void;
}) {
  return (
    <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {pages.map((page) => (
        <li key={page.path} className="min-w-0">
          <GuideChip href={page.path} label={page.navLabel} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  );
}

const TRUST_BADGE =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-[#182232] bg-[#EDE8DD] text-[#E84A27]';

export function HomeSeoBlock({ onOpen }: { onOpen: (path: string) => void }) {
  const featuredHrefs = new Set<string>(FEATURED_GUIDES.map((guide) => guide.href));
  const guidePages = LANDINGS.filter((page) => !featuredHrefs.has(page.path));
  return (
    <section className="bg-[#F6F3EC]" id="prefooter-seo">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 sm:pt-14">
        <div className="min-w-0 border-[1.5px] border-[#182232] rounded-[6px] p-6 sm:p-10 shadow-[0px_3px_0px_#182232]">
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
            <li className="flex min-w-0 items-center gap-3">
              <span className={TRUST_BADGE}>
                <Banknote aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
              </span>
              <span className="min-w-0 font-headline text-sm font-bold leading-snug text-[#182232]">
                Cash on delivery across Pakistan
              </span>
            </li>
            <li className="flex min-w-0 items-center gap-3">
              <WhatsAppLink className="group flex w-full min-w-0 items-center gap-3">
                <span className={TRUST_BADGE}>
                  <MessageCircle aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
                </span>
                <span className="min-w-0 font-headline text-sm font-bold leading-snug text-[#182232] group-hover:text-[#E84A27]">
                  WhatsApp {config.whatsappPhone}
                </span>
              </WhatsAppLink>
            </li>
            <li className="flex min-w-0 items-center gap-3">
              <span className={TRUST_BADGE}>
                <MapPin aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
              </span>
              <span className="min-w-0 font-headline text-sm font-bold leading-snug text-[#182232]">Karachi based</span>
            </li>
          </ul>

          <div className="mt-8 border-t border-[#182232]/15 pt-8" id="toy-guides">
            <h2 className="font-headline text-[20px] sm:text-[24px] font-extrabold text-[#182232] tracking-[-0.03em]">
              Toy guides
            </h2>
            <p className="font-body text-sm text-[#5A6270] mt-1.5 leading-relaxed">
              Price guides and picks for parents in Pakistan
            </p>
            <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <li className="min-w-0">
                <a
                  href="/shop"
                  onClick={(event) => openLink(event, '/shop', onOpen)}
                  className="btn-secondary flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm"
                >
                  <span className="min-w-0 break-words">Shop all toys</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                </a>
              </li>
              {FEATURED_GUIDES.map((guide) => (
                <li key={guide.href} className="min-w-0">
                  <a
                    href={guide.href}
                    onClick={(event) => openLink(event, guide.href, onOpen)}
                    className="btn-secondary flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm"
                  >
                    <span className="min-w-0 break-words">{guide.label}</span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
            <h3 className="font-headline text-base font-bold text-[#182232] mt-6">Shop by category</h3>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <a
                    href={`/category/${category.slug}`}
                    onClick={(event) => openLink(event, `/category/${category.slug}`, onOpen)}
                    className="text-[#0F3D9C] hover:text-[#E84A27]"
                  >
                    {category.name}
                  </a>
                </li>
              ))}
            </ul>
            <GuideChipGrid pages={guidePages} onOpen={onOpen} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function GuideLinks({ onOpen, hubOnly = false }: { onOpen: (path: string) => void; hubOnly?: boolean }) {
  const pages = hubOnly
    ? LANDINGS
    : LANDINGS.filter((page) => page.path !== '/toys-for-kids-pakistan');
  return (
    <section className="border-t border-[#DCD7CC] pt-8" id="toy-guides">
      <h2 className="font-headline text-lg font-bold text-[#182232]">Toy guides</h2>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
        {pages.map((page) => (
          <li key={page.path}>
            <a
              href={page.path}
              onClick={(event) => {
                event.preventDefault();
                onOpen(page.path);
              }}
              className="text-[#5A6270] hover:text-[#E84A27]"
            >
              {page.navLabel}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
