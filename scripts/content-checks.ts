import fs from 'node:fs';
import path from 'node:path';
import { LANDINGS, landingProducts } from '../src/data/landings';
import { PRODUCTS } from '../src/data/products';
import { POPULAR_PRICE_PATHS } from '../src/data/landings';
import { rupees } from '../src/lib/money';

const SHOP_AMOUNTS = new Set([250, 300, 3500]);

function walk(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (/\.(tsx?|html)$/.test(entry.name)) acc.push(full);
  }
  return acc;
}

/** Visible copy must spell the brand 'A & S Toys'. alternateName fields may use the other forms. */
export function assertBrandCopy(distDir: string): void {
  const hits: string[] = [];
  const pattern = /A&S Toys|A and S Toys/;
  for (const file of walk('src')) {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, index) => {
      if (line.includes('alternateName')) return;
      if (pattern.test(line)) hits.push(`${file}:${index + 1}: ${line.trim()}`);
    });
  }
  for (const file of walk(distDir)) {
    const visible = fs.readFileSync(file, 'utf8').replace(/<script[\s\S]*?<\/script>/gi, '');
    if (pattern.test(visible)) hits.push(`${file}: visible HTML`);
  }
  if (hits.length) {
    throw new Error(`Brand spelling in visible copy:\n${hits.join('\n')}`);
  }
}

function rupeeAmounts(text: string): number[] {
  return [...text.matchAll(/Rs\.?\s*([0-9][0-9,]*)/g)].map((match) => Number(match[1].replace(/,/g, '')));
}

function landingText(page: (typeof LANDINGS)[number] & {
  intro?: string;
  sections?: {
    heading: string;
    paragraphs?: string[];
    list?: string[];
    table?: { caption: string; columns: string[]; rows: string[][] };
  }[];
}): string {
  const parts: string[] = [page.title, page.description, page.h1, ...page.paragraphs];
  if (page.intro) parts.push(page.intro);
  for (const faq of page.faqs) parts.push(faq.question, faq.answer);
  for (const section of page.sections ?? []) {
    parts.push(section.heading, ...(section.paragraphs ?? []), ...(section.list ?? []));
    if (section.table) {
      parts.push(section.table.caption, ...section.table.columns, ...section.table.rows.flat());
    }
  }
  return parts.join('\n');
}

/**
 * A sentence that names one of our products and states an Rs amount must use that product's price.
 * Shop figures (Rs 250, Rs 300, Rs 3,500) and market-listing sentences are allowed.
 */
export function assertLandingPrices(): void {
  const problems: string[] = [];
  for (const page of LANDINGS) {
    const sentences = landingText(page).split(/(?<=[.!?])\s+|\n+/);
    for (const sentence of sentences) {
      if (/shop listings|other shops|elsewhere|usually cost/i.test(sentence)) continue;
      for (const product of PRODUCTS) {
        if (!sentence.includes(product.title)) continue;
        for (const amount of rupeeAmounts(sentence)) {
          if (amount === product.price || SHOP_AMOUNTS.has(amount)) continue;
          problems.push(`${page.path}: "${product.title}" near Rs ${amount}, catalog price is Rs ${product.price}`);
        }
      }
    }
  }
  if (problems.length) {
    throw new Error(`Landing price mismatch:\n${problems.join('\n')}`);
  }
}

const SITE_HOSTS = new Set(['usmanitoys.com', 'www.usmanitoys.com']);

/** Same-site path ends in a slash. The bare root "/" is the only exception. */
function sameSiteSlashPath(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('#')) return null;
  let path = '';
  if (/^https?:\/\//i.test(trimmed)) {
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      return null;
    }
    if (!SITE_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    path = parsed.pathname;
  } else if (trimmed.startsWith('/')) {
    path = trimmed.split(/[?#]/)[0];
  } else {
    return null;
  }
  if (path === '/') return null;
  return path.endsWith('/') ? path : null;
}

const TODO_PLACEHOLDERS = [
  'TODO: delivery charges',
  'TODO: courier',
  'TODO: 7-day exchange policy',
];

/** Prerendered pages must state the real delivery and exchange notes, not TODO fallbacks. */
export function assertNoTodoPlaceholders(distDir: string): void {
  const hits: string[] = [];
  for (const file of walk(distDir).filter((entry) => entry.endsWith('.html'))) {
    const text = fs.readFileSync(file, 'utf8');
    for (const phrase of TODO_PLACEHOLDERS) {
      if (text.includes(phrase)) hits.push(`${path.relative(distDir, file)}: ${phrase}`);
    }
  }
  if (hits.length) {
    throw new Error(`TODO placeholder in prerendered HTML:\n${hits.join('\n')}`);
  }
}

function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

/** Title, meta, price, and FAQ checks for the wave of price pages. */
export function assertWavePricePages(distDir: string): void {
  const problems: string[] = [];
  for (const pagePath of POPULAR_PRICE_PATHS) {
    const page = LANDINGS.find((item) => item.path === pagePath);
    const file = path.join(distDir, pagePath.replace(/^\//, ''), 'index.html');
    if (!page) {
      problems.push(`missing landing ${pagePath}`);
      continue;
    }
    if (page.title.length >= 60) problems.push(`${pagePath} title length ${page.title.length}: ${page.title}`);
    if (page.description.length >= 155) problems.push(`${pagePath} meta length ${page.description.length}: ${page.description}`);
    if (!fs.existsSync(file)) {
      problems.push(`missing html ${pagePath}`);
      continue;
    }
    const html = fs.readFileSync(file, 'utf8');
    if (html.includes('TODO')) problems.push(`${pagePath} TODO`);
    if (/aggregaterating/i.test(html)) problems.push(`${pagePath} AggregateRating`);
    if (/spider/i.test(html)) problems.push(`${pagePath} Spider`);
    const title = decodeHtml(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
    if (title !== page.title) problems.push(`${pagePath} title mismatch: ${title}`);
    const h1s = [...html.matchAll(/<h1>([^<]*)<\/h1>/g)].map((match) => decodeHtml(match[1]));
    if (h1s.length !== 1 || h1s[0] !== page.h1) problems.push(`${pagePath} h1 ${JSON.stringify(h1s)}`);
    const meta = decodeHtml(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
    if (meta !== page.description) problems.push(`${pagePath} meta mismatch: ${meta}`);
    const canonical = `https://usmanitoys.com${pagePath}`;
    if (!html.includes(`rel="canonical" href="${canonical}"`)) problems.push(`${pagePath} canonical`);
    const ogTitle = decodeHtml(html.match(/<meta property="og:title" content="([^"]*)"/)?.[1] ?? '');
    const ogDesc = decodeHtml(html.match(/<meta property="og:description" content="([^"]*)"/)?.[1] ?? '');
    if (ogTitle !== page.title) problems.push(`${pagePath} og:title`);
    if (ogDesc !== page.description) problems.push(`${pagePath} og:description`);
    if (!html.includes('FAQPage')) problems.push(`${pagePath} missing FAQPage`);
    for (const product of landingProducts(page)) {
      if (!html.includes(rupees(product.price).replace(/&/g, '&amp;'))) {
        problems.push(`${pagePath} missing visible price ${rupees(product.price)} for ${product.slug}`);
      }
    }
    const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    let listOrProduct = false;
    const offerPrices = new Map<string, string>();
    for (const match of scripts) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(match[1].replace(/\\u003c/g, '<'));
      } catch (error) {
        problems.push(`${pagePath} invalid json-ld ${String(error)}`);
        continue;
      }
      const nodes = Array.isArray(parsed) ? parsed : [parsed];
      for (const node of nodes) {
        if (!node || typeof node !== 'object') continue;
        const record = node as Record<string, unknown>;
        if (record['@type'] === 'ItemList' || record['@type'] === 'Product') listOrProduct = true;
        if (record['@type'] === 'Product') {
          const offers = record.offers as { priceCurrency?: string; price?: string } | undefined;
          if (offers?.priceCurrency === 'PKR' && typeof offers.price === 'string') {
            offerPrices.set(String(record.name), offers.price);
          }
        }
      }
    }
    if (!listOrProduct) problems.push(`${pagePath} missing ItemList or Product`);
    for (const product of landingProducts(page)) {
      const price = offerPrices.get(product.title);
      if (price !== String(product.price)) {
        problems.push(`${pagePath} offer ${product.slug} json ${price ?? 'missing'} expected ${product.price}`);
      }
    }
  }
  if (problems.length) {
    throw new Error(`Wave price pages:\n${problems.join('\n')}`);
  }
}

/**
 * Prerendered HTML must not link to or declare a same-site URL with a trailing
 * slash. Root https://usmanitoys.com/ is allowed.
 */
export function assertNoTrailingSlash(distDir: string): void {
  const hits: string[] = [];
  const files = walk(distDir).filter((file) => file.endsWith('.html') || file.endsWith('.xml'));
  const pattern = /(?:href|content|item)\s*=\s*"([^"]+)"|<(?:loc|image:loc)>([^<]+)<|"(@id|url|item)"\s*:\s*"([^"]+)"/g;
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const match of text.matchAll(pattern)) {
      const value = match[1] || match[2] || match[4] || '';
      const bad = sameSiteSlashPath(value);
      if (bad) hits.push(`${path.relative(distDir, file)}: ${value}`);
    }
  }
  if (hits.length) {
    throw new Error(`Trailing-slash URL in prerendered output:\n${hits.join('\n')}`);
  }
}
