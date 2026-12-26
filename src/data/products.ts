import catalog from '../../content/products.json';
import { config } from '../config';
import { Product, Category } from '../types';

/**
 * Catalog. Editors change content/products.json (or /admin).
 * Rebuild after edits so sitemap and prerendered pages update.
 *
 * Photos live in public/images/products. image is the card.
 * galleryImages are the other angles. The product page only renders
 * the photos that exist. Do not commit the source grids.
 *
 * content/products.json stores the description before the shared order notes.
 * item() appends those notes, the standard price questions, and stock.
 *
 * Product fields:
 * - id: unique, e.g. "ast-013"
 * - title: shop name
 * - slug: unique url slug, used at /products/:slug
 * - category: a CATEGORIES slug
 * - categoryName: that category's name
 * - ageRange: optional. Only when the age is printed on the box.
 * - ageLabel: optional short label, e.g. "Ages 3+"
 * - price: number, PKR
 * - originalPrice?: compare-at price, PKR
 * - discountBadge?: short ribbon text
 * - badgeType?: "new" | "sale" | "hot"
 * - stock: number
 * - inStock: boolean
 * - image: site path, such as /images/products/name-1.webp
 * - galleryImages: string[]
 * - shortDescription: one sentence for cards and search
 * - fullDescription: longer copy, at least 120 words with the shared order notes
 * - features: string[]
 * - materials: string
 * - safetyNotes: string
 * - dimensions?: string
 * - isTrending?: boolean — sorts first in the shop
 * - isEarlyYears?: boolean — shows in the ages 0–3 row
 * - seoTitle?: unused. productTitle() builds the document title. The karaoke set title includes "Kids Mic and Speaker Price in Pakistan - Rs 1,200".
 * - seoDescription: set in item() to the price-led meta sentence
 *
 * Do not add review counts, piece counts, or age ranges that are not on the box.
 * Category item counts on the homepage are counted from PRODUCTS.
 */

const photo = (base: string, angle: number) =>
  `/images/products/${base}-${angle}.webp`;

function rs(amount: number): string {
  return `Rs ${amount.toLocaleString('en-PK')}`;
}

function settingRupees(raw: string): string {
  return rs(Number(String(raw).replace(/[^0-9.]/g, '')));
}

/** Same sentence as productDescription() in src/lib/seo.ts. */
function catalogSeoDescription(shortDescription: string, title: string, price: number): string {
  const short = (shortDescription || title).trim().replace(/\.$/, '');
  const suffix = ` ${rs(price)}. Cash on delivery across Pakistan.`;
  const full = `${short}.${suffix}`;
  if (full.length <= 155) return full;
  const budget = Math.max(24, 155 - suffix.length - 1);
  const clipped = short.slice(0, budget).replace(/\s+\S*$/, '').replace(/[.,;:]$/, '');
  return `${clipped}.${suffix}`;
}

function standardFaqs(title: string, price: number): { question: string; answer: string }[] {
  return [
    {
      question: `How much is the ${title}?`,
      answer: `The ${title} is ${rs(price)}.`,
    },
    {
      question: 'Can I pay cash on delivery?',
      answer: 'Yes. You pay the rider on delivery. Checkout also lists JazzCash, EasyPaisa, and bank transfer.',
    },
    {
      question: 'What does delivery cost?',
      answer: `Delivery is ${settingRupees(config.deliveryCharges)}. It is free when the order reaches ${settingRupees(config.freeShippingOver)}. The courier named by the shop is ${config.courier}. Allow 2-5 days.`,
    },
  ];
}

/** Facts already on the shop record. Appended so every description stays inside those facts. */
const ORDER_NOTES =
  'A & S Toys sells this from Karachi and ships nationwide across Pakistan. Payment on the website is cash on delivery. A delivery charge applies, and delivery is free when the order total reaches Rs 3,500. The courier named by the shop is TCS/Leopards. The exchange note is a 7-day replacement for transit damage. Orders are delivered across Pakistan. The material is plastic. Check the box for the age grade, piece count, and measurements. Shop prices are from Rs 300.';

function item(input: {
  id: string;
  title: string;
  /** PKR. Never above 2300. */
  price: number;
  slug: string;
  category: string;
  categoryName: string;
  shortDescription: string;
  fullDescription: string;
  features: string[];
  angles?: number;
  /** Filename base for /images/products/${imageBase}-N.webp. Defaults to the slug. */
  imageBase?: string;
  /** Previous plain product name. */
  oldName?: string;
  /** Photo 1 alt detail from the product record. */
  altDetail?: string;
  /** Extra 2-3 sentence paragraph, facts already on this record. */
  lead?: string;
  faqs?: { question: string; answer: string }[];
  /** Overrides the numbered image set. */
  image?: string;
  galleryImages?: string[];
}): Product {
  const { angles = 4, fullDescription, image, galleryImages, imageBase, oldName, altDetail, faqs, ...fields } = input;
  const base = imageBase || fields.slug;
  return {
    ...fields,
    oldName,
    altDetail,
    seoDescription: catalogSeoDescription(fields.shortDescription, fields.title, fields.price),
    faqs: [...standardFaqs(fields.title, fields.price), ...(faqs ?? [])],
    fullDescription: `${fullDescription.trim()} ${ORDER_NOTES}`,
    stock: 10,
    inStock: true,
    image: image || photo(base, 1),
    galleryImages: galleryImages?.length
      ? galleryImages
      : Array.from({ length: Math.max(0, angles - 1) }, (_, index) => photo(base, index + 2)),
    materials: 'Plastic',
    safetyNotes: 'Check the box for the age grade.',
  };
}

export const CATEGORIES: Category[] = [
  {
    id: 'building-blocks',
    name: 'A & S Building Blocks',
    slug: 'building-blocks',
    description: 'Building block sets, in a carry case and a storage bag.',
    image: '/images/categories/building-blocks-cine.webp',
  },
  {
    id: 'pretend-play',
    name: 'A & S Pretend Play',
    slug: 'pretend-play',
    description: 'Toy kitchens and water dispensers for pretend play.',
    image: '/images/categories/pretend-play-cine.webp',
  },
  {
    id: 'dolls-figures',
    name: 'Dolls & Figures',
    slug: 'dolls-figures',
    description: 'A crawling baby doll, a duck slide track, and dinosaur figures.',
    image: '/images/categories/dolls-figures-cine.webp',
  },
  {
    id: 'vehicles',
    name: 'Vehicles',
    slug: 'vehicles',
    description: 'Off-road and construction vehicles, a light-up car set, and an RC flying helicopter toy.',
    image: '/images/products/friction-off-road-vehicle-jeep-desert.webp',
  },
  {
    id: 'bubble-water',
    name: 'Bubble & Water',
    slug: 'bubble-water',
    description: 'A water bubble toy and bubble guns, plus a water bullet gun.',
    image: '/images/categories/bubble-water-cine.webp',
  },
  {
    id: 'gadgets-music',
    name: 'Gadgets & Music',
    slug: 'gadgets-music',
    description: 'A web shooter glove set, a dancing cactus, a toy phone, a karaoke set, and a mini fan.',
    image: '/images/categories/gadgets-music-cine.webp',
  },
  {
    id: 'games',
    name: 'Games',
    slug: 'games',
    description: 'A tray game with turtle pieces and yellow balls.',
    image: photo('hungry-turtle-game', 1),
  },
];

interface ProductRecord {
  id: string;
  title: string;
  slug: string;
  price: number;
  category: string;
  categoryName: string;
  image?: string;
  galleryImages?: string[];
  shortDescription: string;
  fullDescription: string;
  features: string[];
  oldName?: string;
  altDetail?: string;
  lead?: string;
  faqs?: { question: string; answer: string }[];
  angles?: number;
  imageBase?: string;
}

export const PRODUCTS: Product[] = (catalog.products as ProductRecord[]).map((record) => {
  if (!record.id?.trim() || !record.title?.trim() || !record.slug?.trim()) {
    throw new Error('A product is missing an id, name, or slug');
  }
  if (!Number.isFinite(record.price)) {
    throw new Error(`Product ${record.slug} has no price`);
  }
  return item(record);
});

const slugs = new Set<string>();
for (const product of PRODUCTS) {
  if (slugs.has(product.slug)) throw new Error(`Duplicate product slug ${product.slug}`);
  slugs.add(product.slug);
}

/** Kitchen set and both building-block products, linked from the about page. */
export const ABOUT_FEATURED_SLUGS = [
  'kitchen-play-set',
  'building-blocks-play-set',
  'big-building-blocks-bag',
] as const;

/** Same-category toys first, then the rest of the catalog. */
export function relatedProducts(product: Pick<Product, 'slug' | 'category'>, limit = 4): Product[] {
  const others = PRODUCTS.filter((item) => item.slug !== product.slug);
  const same = others.filter((item) => item.category === product.category);
  const rest = others.filter((item) => item.category !== product.category);
  return [...same, ...rest].slice(0, limit);
}

export const PAKISTANI_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Peshawar',
  'Faisalabad',
  'Multan',
  'Gujranwala',
  'Sialkot',
  'Quetta',
  'Hyderabad',
  'Abbottabad',
  'Sargodha',
  'Bahawalpur',
  'Sukkur',
  'Mirpur (AJK)',
  'Mardan',
  'Gujrat',
  'Other Pakistan City'
];
