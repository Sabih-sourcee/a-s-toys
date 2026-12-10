import landingFile from '../../content/landings.json';
import { PRODUCTS } from './products';
import { findProduct } from '../lib/money';
import { absolutePageUrl, organizationId, productJsonLd } from '../lib/seo';

export interface LandingFaq {
  question: string;
  answer: string;
}

export interface LandingSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  table?: { caption: string; columns: string[]; rows: string[][] };
  /** Product slugs. Rendered as Product | Price | link from PRODUCTS. */
  priceTable?: string[];
  /** Photos and record lines for these products. */
  productSlugs?: string[];
  links?: { href: string; label: string }[];
  /** Cards for the real category pages, with count and cheapest price. */
  categoryCards?: boolean;
}

export interface LandingPage {
  path: string;
  navLabel: string;
  title: string;
  description: string;
  h1: string;
  paragraphs: string[];
  faqs: LandingFaq[];
  productSlugs: string[];
  kind?: 'collection' | 'guide';
  /** Direct answer, 40-60 words, rendered first. */
  intro?: string;
  sections?: LandingSection[];
  /** Other landing paths, shown as Related guides. */
  related?: string[];
  /** ISO date. Rendered as Prices checked, and used as dateModified. */
  updated?: string;
  breadcrumb?: { name: string; path: string }[];
  /** Catalog slug. When set, the page also emits that product's Product/Offer JSON-LD. */
  offerSlug?: string;
  /** Price table rendered under the H1, before the long body, so prices sit above the fold. */
  leadPriceTable?: string[];
}

type CmsRow = string[] | { cells?: string[] };

interface CmsSection extends Omit<LandingSection, 'table'> {
  table?: { caption: string; columns: string[]; rows: CmsRow[] };
}

interface CmsPage extends Omit<LandingPage, 'sections'> {
  sections?: CmsSection[];
}

function filled<T>(value: T[] | undefined): T[] | undefined {
  return value && value.length > 0 ? value : undefined;
}

function normalizeSection(section: CmsSection): LandingSection {
  const { table, list, links, priceTable, productSlugs, paragraphs, ...rest } = section;
  const next: LandingSection = { ...rest };
  const keptParagraphs = filled(paragraphs);
  if (keptParagraphs) next.paragraphs = keptParagraphs;
  const keptList = filled(list);
  if (keptList) next.list = keptList;
  const keptLinks = filled(links);
  if (keptLinks) next.links = keptLinks;
  const keptPrices = filled(priceTable);
  if (keptPrices) next.priceTable = keptPrices;
  const keptProducts = filled(productSlugs);
  if (keptProducts) next.productSlugs = keptProducts;
  if (table && (table.caption || table.columns?.length || table.rows?.length)) {
    next.table = {
      caption: table.caption,
      columns: table.columns ?? [],
      rows: table.rows.map((row) => (Array.isArray(row) ? row : [...(row.cells ?? [])])),
    };
  }
  return next;
}

function loadLandings(): LandingPage[] {
  const pages = landingFile.pages as CmsPage[];
  const paths = new Set<string>();
  return pages.map((page) => {
    if (!page.path?.startsWith('/')) throw new Error('A landing page is missing its path');
    if (paths.has(page.path)) throw new Error(`Duplicate landing path ${page.path}`);
    paths.add(page.path);
    return {
      ...page,
      paragraphs: page.paragraphs ?? [],
      faqs: page.faqs ?? [],
      productSlugs: page.productSlugs ?? [],
      leadPriceTable: filled(page.leadPriceTable),
      sections: page.sections?.map(normalizeSection),
    };
  });
}

/** Price and guide pages. Editors change content/landings.json (or /admin). */
export const LANDINGS: LandingPage[] = loadLandings();

/** Price pages checked in the build. Same set as the December 2026 guides. */
export const POPULAR_PRICE_PATHS = [
  '/water-gun-price-pakistan',
  '/toy-cars-price-pakistan',
  '/mini-handheld-fan-price-pakistan',
  '/toys-under-500-pakistan',
  '/dancing-cactus-toy-price-pakistan',
  '/toy-mobile-phone-price-pakistan',
  '/baby-doll-toy-price-pakistan',
  '/birthday-gifts-for-kids-pakistan',
  '/web-shooter-toy-price-pakistan',
  '/bubble-guns-pakistan',
];

/** Guides added in the December 2026 price wave. */
export const NEW_PRICE_PATHS = [
  '/water-gun-price-pakistan',
  '/toy-cars-price-pakistan',
  '/mini-handheld-fan-price-pakistan',
  '/dancing-cactus-toy-price-pakistan',
  '/toy-mobile-phone-price-pakistan',
  '/baby-doll-toy-price-pakistan',
  '/birthday-gifts-for-kids-pakistan',
  '/web-shooter-toy-price-pakistan',
];

/** Footer keeps the older guides and adds four of the new price pages. */
export const FOOTER_PRICE_PATHS = [
  '/water-gun-price-pakistan',
  '/toy-cars-price-pakistan',
  '/birthday-gifts-for-kids-pakistan',
  '/dancing-cactus-toy-price-pakistan',
];

const BIRTHDAY_GIFTS = '/birthday-gifts-for-kids-pakistan';

const CATEGORY_GUIDES: Record<string, string[]> = {
  'building-blocks': ['/building-blocks-toys-pakistan'],
  'pretend-play': [
    '/water-dispenser-toys-pakistan',
    '/kitchen-set-toys-pakistan',
    '/return-gifts-for-kids-pakistan',
    '/baby-doll-toy-price-pakistan',
    '/toy-mobile-phone-price-pakistan',
  ],
  'dolls-figures': ['/dinosaur-toys-pakistan', '/baby-doll-toy-price-pakistan'],
  vehicles: ['/rc-helicopter-price-pakistan', '/toy-cars-price-pakistan'],
  'bubble-water': [
    '/bubble-guns-pakistan',
    '/water-gun-price-pakistan',
    '/return-gifts-for-kids-pakistan',
  ],
  'gadgets-music': [
    '/kids-karaoke-mic-speaker-price-pakistan',
    '/kids-mic-speaker-price-pakistan',
    '/return-gifts-for-kids-pakistan',
    '/mini-handheld-fan-price-pakistan',
    '/toy-mobile-phone-price-pakistan',
    '/web-shooter-toy-price-pakistan',
    '/dancing-cactus-toy-price-pakistan',
  ],
  games: ['/toys-price-list-pakistan'],
};

const SHOP_GUIDES = [
  '/toys-price-list-pakistan',
  '/return-gifts-for-kids-pakistan',
  '/toys-cash-on-delivery-pakistan',
  '/toys-under-500-pakistan',
  '/toys-for-kids-pakistan',
  '/water-gun-price-pakistan',
  '/toy-cars-price-pakistan',
  '/mini-handheld-fan-price-pakistan',
  '/dancing-cactus-toy-price-pakistan',
  '/toy-mobile-phone-price-pakistan',
  '/baby-doll-toy-price-pakistan',
  BIRTHDAY_GIFTS,
  '/web-shooter-toy-price-pakistan',
  '/bubble-guns-pakistan',
];

function linksFor(paths: string[]): { href: string; label: string }[] {
  return paths.map((path) => {
    const page = LANDINGS.find((item) => item.path === path);
    if (!page) throw new Error(`Missing landing ${path}`);
    return { href: page.path, label: page.navLabel };
  });
}

export function categoryGuideLinks(slug: string): { href: string; label: string }[] {
  const paths = [...(CATEGORY_GUIDES[slug] ?? [])];
  if (!paths.includes(BIRTHDAY_GIFTS)) paths.push(BIRTHDAY_GIFTS);
  return linksFor(paths);
}

export function shopGuideLinks(): { href: string; label: string }[] {
  return linksFor(SHOP_GUIDES);
}

export function guidesForProduct(slug: string): { href: string; label: string }[] {
  return LANDINGS.filter((page) => (
    page.path !== '/toys-online-karachi'
    && page.path !== '/toys-for-kids-pakistan'
    && page.productSlugs.includes(slug)
  ))
    .map((page) => ({ href: page.path, label: page.navLabel }));
}

export function landingByPath(path: string): LandingPage | undefined {
  return LANDINGS.find((page) => page.path === path);
}

export function landingProducts(page: LandingPage) {
  return page.productSlugs.map((slug) => {
    const product = PRODUCTS.find((item) => item.slug === slug);
    if (!product) throw new Error(`Missing product for ${page.path}: ${slug}`);
    return product;
  });
}

export function pricesCheckedLabel(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `Prices checked ${day} ${months[month - 1]} ${year}`;
}

export function landingJsonLd(page: LandingPage, siteUrl: string) {
  const products = landingProducts(page);
  const pageUrl = absolutePageUrl(siteUrl, page.path);
  const crumbs = page.breadcrumb ?? [
    { name: 'Home', path: '/' },
    { name: page.h1, path: page.path },
  ];
  const nodes: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: absolutePageUrl(siteUrl, crumb.path),
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: page.h1,
      itemListElement: products.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: product.title,
        url: absolutePageUrl(siteUrl, `/products/${product.slug}`),
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    },
  ];
  if (page.kind) {
    nodes.push({
      '@context': 'https://schema.org',
      '@type': page.kind === 'collection' ? 'CollectionPage' : 'Article',
      headline: page.h1,
      name: page.h1,
      dateModified: page.updated,
      publisher: { '@id': organizationId(siteUrl) },
      mainEntityOfPage: pageUrl,
    });
  }
  const offerSlugs = [...new Set([
    ...page.productSlugs,
    ...(page.offerSlug ? [page.offerSlug] : []),
  ])];
  for (const slug of offerSlugs) {
    const [productNode] = productJsonLd(findProduct(slug), siteUrl);
    if (productNode) nodes.push(productNode);
  }
  return nodes;
}
