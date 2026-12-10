import fs from 'node:fs';
import path from 'node:path';
import { loadEnv } from 'vite';
import { config } from '../src/config';
import { PRODUCTS } from '../src/data/products';

/**
 * Google Merchant Center tab-separated feed.
 * Columns, order, and price format match the file hosted at /merchant-feed.tsv.
 * Description is the catalog short description. The server copy of ast-005
 * still has an older sentence; this file follows the catalog.
 * Written into dist only. The Hostinger workflow does not upload or delete it.
 */
const COLUMNS = [
  'id',
  'title',
  'description',
  'link',
  'image_link',
  'additional_image_link',
  'availability',
  'price',
  'condition',
  'brand',
  'identifier_exists',
  'google_product_category',
] as const;

const env = loadEnv('production', process.cwd(), '');
const siteUrl = (env.VITE_SITE_URL || config.siteUrl).replace(/\/$/, '');

function absolute(src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  return `${siteUrl}${src.startsWith('/') ? src : `/${src}`}`;
}

function cell(value: string): string {
  return value.replace(/[\t\r\n]+/g, ' ').trim();
}

const rows = [...PRODUCTS].sort((a, b) => a.title.localeCompare(b.title, 'en'));
const lines = [
  COLUMNS.join('\t'),
  ...rows.map((product) => {
    const gallery = product.galleryImages.filter((src) => src && src !== product.image);
    return [
      product.id,
      product.title,
      product.shortDescription,
      `${siteUrl}/products/${product.slug}`,
      absolute(product.image),
      gallery.map(absolute).join(','),
      product.inStock && product.stock > 0 ? 'in_stock' : 'out_of_stock',
      `${product.price} PKR`,
      'new',
      'A & S Toys',
      'no',
      '1239',
    ].map(cell).join('\t');
  }),
];

const dist = path.resolve('dist');
if (!fs.existsSync(dist)) {
  throw new Error('dist/ is missing. Run the site build before the merchant feed.');
}
fs.writeFileSync(path.join(dist, 'merchant-feed.tsv'), `${lines.join('\r\n')}\r\n`);
console.log(`Wrote merchant-feed.tsv (${rows.length} products)`);
