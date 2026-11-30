import fs from 'node:fs';
import path from 'node:path';
import { LANDINGS } from '../src/data/landings';
import { PRODUCTS } from '../src/data/products';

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

const BANNED_PRERENDER = ['TODO: delivery charges', 'TODO: courier', 'TODO: 7-day exchange policy'];

/** Homepage trust copy, return policy, and the single-toy order URL must be real. */
export function assertPrerenderTrust(distDir: string): void {
  const hits: string[] = [];
  const htmlFiles = walk(distDir).filter((file) => file.endsWith('.html'));
  for (const file of htmlFiles) {
    const text = fs.readFileSync(file, 'utf8');
    for (const phrase of BANNED_PRERENDER) {
      if (text.includes(phrase)) hits.push(`${path.relative(distDir, file)}: ${phrase}`);
    }
    if (text.includes('FreeReturn')) hits.push(`${path.relative(distDir, file)}: FreeReturn`);
    if (text.includes("You're on the list")) hits.push(`${path.relative(distDir, file)}: fake newsletter`);
    if (/WELCOME10|KARACHIJOY|TOYLOVE/.test(text)) hits.push(`${path.relative(distDir, file)}: coupon code`);
  }
  const homePath = path.join(distDir, 'index.html');
  const home = fs.existsSync(homePath) ? fs.readFileSync(homePath, 'utf8') : '';
  if (!/Rs\.?\s*250/.test(home)) hits.push('index.html missing Rs 250');
  if (!home.includes('TCS/Leopards')) hits.push('index.html missing TCS/Leopards');
  if (!home.includes('7-day replacement for transit damage')) hits.push('index.html missing exchange note');
  const policy = path.join(distDir, 'return-policy', 'index.html');
  if (!fs.existsSync(policy)) hits.push('return-policy not prerendered');
  const sitemapPath = path.join(distDir, 'sitemap.xml');
  const sitemap = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
  if (!sitemap.includes('/return-policy')) hits.push('sitemap missing /return-policy');
  const sample = path.join(distDir, 'products', 'hungry-turtle-game', 'index.html');
  if (!fs.existsSync(sample)) {
    hits.push('sample product page missing');
  } else {
    const productHtml = fs.readFileSync(sample, 'utf8');
    if (!/Rs\.?\s*250/.test(productHtml) || !productHtml.includes('2-5 days') || !productHtml.includes('Order this toy (COD)')) {
      hits.push('product page missing delivery facts next to the COD order link');
    }
  }
  const order = path.join(distDir, 'order', 'hungry-turtle-game', 'index.html');
  if (!fs.existsSync(order)) hits.push('order URL not prerendered');
  if (hits.length) {
    throw new Error(`Prerender trust check:\n${hits.join('\n')}`);
  }
}
