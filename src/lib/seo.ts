import { HOME_FAQS, ORDER_STEPS, SHOP } from '../data/homeFaq';
import { config, officialProfiles } from '../config';
import { PRODUCTS } from '../data/products';
import { rupees } from './money';
import { Product } from '../types';

export const BRAND = 'A & S Toys';

const lowestCatalogPrice = Math.min(...PRODUCTS.map((product) => product.price));
const highestCatalogPrice = Math.max(...PRODUCTS.map((product) => product.price));

export function productTitle(product: Pick<Product, 'title' | 'price' | 'slug'>): string {
  if (product.slug === 'duck-slide-track') {
    return `Duck Slide Toy Price in Pakistan - ${rupees(product.price)} | ${BRAND}`;
  }
  if (product.slug === 'mini-water-dispenser-toy') {
    if (product.price !== 380) throw new Error('Mini water dispenser title price drifted');
    return 'Mini Water Dispenser Toy for Kids Rs 380 | COD';
  }
  return `${product.title} | ${rupees(product.price)} | Price in Pakistan | Cash on Delivery`;
}

/** Price-led sentence. Used even when a product record has no seoDescription. */
export function productDescription(product: Pick<Product, 'title' | 'price' | 'slug'>): string {
  if (product.slug === 'duck-slide-track') {
    return `Duck slide toy price in Pakistan: the ${product.title} is ${rupees(product.price)}. Cash on delivery from ${BRAND}, with delivery across Pakistan.`;
  }
  if (product.slug === 'mini-water-dispenser-toy') {
    if (product.price !== 380) throw new Error('Mini water dispenser meta price drifted');
    return 'A & S Mini Water Dispenser Toy for kids: Rs 380. Cash on delivery in Karachi, delivery across Pakistan in 2-5 days, 7-day replacement for transit damage.';
  }
  return `${product.title} is ${rupees(product.price)}. Cash on delivery from ${BRAND} in Karachi, with delivery across Pakistan in 2-5 days.`;
}

/** Plain shelf name and the description clause. Titles must not repeat the brand. */
const CATEGORY_SHELF: Record<string, { name: string; blurb: string }> = {
  'building-blocks': {
    name: 'Building Blocks',
    blurb: 'Building block sets, in a carry case and a storage bag.',
  },
  'pretend-play': {
    name: 'Pretend Play',
    blurb: 'Toy kitchens and water dispensers for pretend play.',
  },
  'dolls-figures': {
    name: 'Dolls & Figures',
    blurb: 'A crawling baby doll, a duck slide track, and dinosaur figures.',
  },
  vehicles: {
    name: 'Vehicles',
    blurb: 'Off-road jeep, construction trucks, light-up car set, and RC flying helicopter.',
  },
  'bubble-water': {
    name: 'Bubble & Water',
    blurb: 'A water bubble toy and bubble guns, plus a water bullet gun.',
  },
  'gadgets-music': {
    name: 'Gadgets & Music',
    blurb: 'Web shooter glove, dancing cactus, toy phone, karaoke set, and a mini fan.',
  },
  games: {
    name: 'Games',
    blurb: 'A tray game with turtle pieces and yellow balls.',
  },
};

function cheapestInCategory(slug: string): number {
  const prices = PRODUCTS.filter((product) => product.category === slug).map((product) => product.price);
  if (!prices.length) throw new Error(`No products in category ${slug}`);
  return Math.min(...prices);
}

function shelfFor(slug: string): { name: string; blurb: string } {
  const shelf = CATEGORY_SHELF[slug];
  if (!shelf) throw new Error(`No shelf copy for category ${slug}`);
  return shelf;
}

/** First clause of the category title, also used as the H1. */
export function categoryHeading(slug: string): string {
  const from = rupees(cheapestInCategory(slug));
  if (slug === 'building-blocks') return `Building Block Sets from ${from}`;
  return `${shelfFor(slug).name} Price in Pakistan from ${from}`;
}

export function categoryTitle(slug: string): string {
  if (slug === 'bubble-water') {
    if (cheapestInCategory(slug) !== 500) throw new Error('Bubble-water title price drifted');
    return 'Water Bubble Gun Price in Pakistan from Rs 500 | COD';
  }
  if (slug === 'gadgets-music') {
    if (cheapestInCategory(slug) !== 300) throw new Error('Gadgets title price drifted');
    return 'Kids Gadgets and Music Toys from Rs 300 | COD Pakistan';
  }
  if (slug === 'building-blocks') {
    const carry = PRODUCTS.find((product) => product.slug === 'building-blocks-play-set');
    const bag = PRODUCTS.find((product) => product.slug === 'big-building-blocks-bag');
    if (!carry || !bag) throw new Error('Missing building block products');
    return `Building Block Sets | Carry Case ${rupees(carry.price)} and Mesh Bag ${rupees(bag.price)} | ${BRAND}`;
  }
  return `${categoryHeading(slug)} | Cash on Delivery | ${BRAND}`;
}

function expectPrice(slug: string, price: number): void {
  const product = PRODUCTS.find((item) => item.slug === slug);
  if (!product || product.price !== price) {
    throw new Error(`Catalog price for ${slug} is ${product?.price ?? 'missing'}, expected ${price}`);
  }
}

export function categoryDescription(slug: string): string {
  if (slug === 'bubble-water') {
    expectPrice('battery-bubble-gun', 500);
    expectPrice('gatling-bubble-gun', 550);
    expectPrice('water-bullet-gun', 750);
    return 'Water bubble gun and bubble gun toys from Rs 500: battery bubble gun Rs 500, gatling Rs 550, water bullet gun Rs 750. Cash on delivery, A & S Toys.';
  }
  if (slug === 'gadgets-music') {
    expectPrice('toy-flip-phone', 300);
    expectPrice('mini-handheld-fan', 440);
    expectPrice('web-shooter-glove-set', 600);
    expectPrice('dancing-cactus-toy', 1100);
    expectPrice('karaoke-speaker-set', 1200);
    return 'Toy flip phone Rs 300, mini fan Rs 440, web shooter glove Rs 600, dancing cactus Rs 1,100, karaoke set Rs 1,200. Cash on delivery, A & S Toys Karachi.';
  }
  const shelf = shelfFor(slug);
  return `${shelf.name} in Pakistan from ${rupees(cheapestInCategory(slug))}. ${shelf.blurb} Cash on delivery from ${BRAND} in Karachi.`;
}

/** Category questions that also go into FAQPage JSON-LD. */
export function categoryFaqs(slug: string): { question: string; answer: string }[] {
  if (slug !== 'bubble-water') return [];
  return [{
    question: 'What is the water bubble gun price in Pakistan?',
    answer: 'Battery Bubble Gun Rs 500, Gatling Bubble Gun Rs 550, Water Bullet Gun Rs 750. Cash on delivery.',
  }];
}

export const ABOUT_TITLE = 'A & S Toys Shop Karachi | About, FAQ and Delivery in Pakistan';
export const ABOUT_DESCRIPTION =
  `A & S Toys is a Karachi toy shop with toys from ${rupees(lowestCatalogPrice)}, cash on delivery, and delivery across Pakistan in 2-5 business days. FAQ, policies, and all toys.`;

if (PRODUCTS.length !== 22 || lowestCatalogPrice !== 300 || highestCatalogPrice !== 2300) {
  throw new Error('Home and shop copy no longer match the 22-toy catalog');
}

export const HOME_TITLE = 'A & S Toys | Toys Online Karachi from Rs 300 | COD';
export const HOME_DESCRIPTION =
  'A & S Toys: online toy shop in Karachi. 22 toys from Rs 300, cash on delivery, 2-5 day delivery across Pakistan. Order on the site or WhatsApp.';
export const HOME_H1 = 'A & S Toys: Toys Online in Karachi and Pakistan';

export const SHOP_TITLE = `All Toys Price in Pakistan from ${rupees(lowestCatalogPrice)} | COD, Home Delivery`;
if (SHOP_TITLE.length > 60) throw new Error(`Shop title is ${SHOP_TITLE.length} characters`);
export const SHOP_DESCRIPTION =
  `All A & S Toys prices in Pakistan, from ${rupees(lowestCatalogPrice)} to ${rupees(highestCatalogPrice)}. Cash on delivery, with home delivery across Pakistan in 2-5 days.`;
export const SHOP_H1 = `All Toys Price in Pakistan from ${rupees(lowestCatalogPrice)}`;

export const CONTACT_TITLE = 'Contact and Wholesale | A & S Toys Pakistan';
export const CONTACT_DESCRIPTION =
  'A & S Toys is an online store in Karachi with home delivery across Pakistan. Order by cash on delivery or WhatsApp. Wholesale inquiries welcome.';
export const CONTACT_H1 = 'Wholesale & brand inquiries';

export const RETURN_POLICY_H1 = 'Return policy';
export const RETURN_POLICY_TITLE = `Return Policy | ${config.exchangePolicy} | ${BRAND}`;
export const RETURN_POLICY_DESCRIPTION =
  `${BRAND} offers a ${config.exchangePolicy}. Delivery is ${SHOP.deliveryFee}, free over ${SHOP.freeOver}, across Pakistan in ${SHOP.deliveryTime}.`;

/**
 * What each photo shows, in image order. Details only; the product name is added in productPhotoAlt.
 * Search phrases appear once: kids kitchen set with oven and stove, toy oven, building blocks for kids, RC helicopter toy.
 */
const PHOTO_ALTS: Record<string, string[]> = {
  'building-blocks-play-set': [
    'building blocks for kids in a clear bag, front view',
    'three-quarter view of the colorful blocks in the bag',
    'side of the bag of colorful blocks',
    'other side of the bag, showing its depth',
  ],
  'kitchen-play-set': [
    'kids kitchen set with oven and stove, packed with utensils',
    'three-quarter view of the packed stove top and utensils',
    'other side of the packed toy oven and utensils',
    'lower angle of the packed stove top and utensils',
  ],
  'web-shooter-glove-set': [
    'glove and wrist launcher in a clear bag, front view',
    'three-quarter view of the glove and wrist launcher in the bag',
    'another angle of the glove and wrist launcher in the bag',
    'side angle of the packed glove and wrist launcher',
  ],
  'mini-water-dispenser-toy': [
    'small toy water dispenser in a clear bag, front view',
    'three-quarter view of the small dispenser in the bag',
    'other side of the packed small dispenser',
    'lower angle of the small dispenser in the bag',
  ],
  'big-building-blocks-bag': [
    'mesh bag of large colorful blocks, zipper on the right',
    'the mesh bag of large blocks from the other end',
    'zipper panel of the mesh bag of large colorful blocks',
    'top of the mesh bag with the zipper along the edge',
  ],
  'crawling-baby-doll': [
    'crawling doll in a clear bag, side view',
    'three-quarter front of the crawling doll in the bag',
    'back of the crawling doll in the bag',
    'front three-quarter of the crawling doll in the bag',
  ],
  'gatling-bubble-gun': [
    'front of the colorful box with the multi-barrel bubble gun',
    'left side of the gatling bubble gun box',
    'right side of the gatling bubble gun box',
    'top angle of the gatling bubble gun box',
  ],
  'dancing-cactus-toy': [
    'front of the box showing the cactus-shaped toy with a small remote',
    'side of the dancing cactus box',
    'other side of the dancing cactus box',
    'top of the dancing cactus box',
  ],
  'duck-slide-track': [
    'duck slide track and duck figures beside the box',
    'front view of the track and duck figures with the box',
    'the duck figures and slide track laid out by the box',
    'the slide track and duck figures shown with the box',
  ],
  'animal-water-dispenser': [
    'front of the box with the animal face on the dispenser',
    'left side of the animal water dispenser box',
    'right side of the animal water dispenser box',
    'top of the animal water dispenser box',
  ],
  'kitchen-water-dispenser': [
    'front of the kitchen-style dispenser box with a tap',
    'side panel of the kitchen water dispenser box',
    'dispenser out of the box beside the pack',
    'unpacked dispenser with the box beside it',
  ],
  'toy-flip-phone': [
    'open flip-style toy phone beside its box',
    'three-quarter view of the open flip phone and box',
    'side view of the open flip phone beside the box',
    'another three-quarter view of the flip phone and box',
  ],
  'friction-off-road-vehicle': [
    'friction off-road jeep on a sandy track',
    'the same off-road jeep on a white background',
  ],
  'karaoke-speaker-set': [
    'toy speaker with two microphones, out of the box',
    'side of the toy speaker with the two microphones',
    'other side of the speaker and two microphones',
    'top of the speaker with the two microphones',
  ],
  'light-music-car-set': [
    'front of the window boxes, with lights and music on the pack',
    'another front view of the boxed light and music car set',
    'the stacked window boxes of the car set',
    'the car set boxes from a lower front angle',
  ],
  'rc-flying-helicopter-toy': [
    'RC helicopter toy in a window box with the hand controller',
    'three-quarter view of the helicopter box and hand controller',
    'front of the helicopter window box',
    'another three-quarter view of the helicopter box',
  ],
  'friction-construction-trucks': [
    'friction construction trucks beside the header bag',
    'overhead view of the trucks and the bag',
    'the trucks and bag from above',
    'the loose trucks next to the packed bag',
  ],
  'water-bullet-gun': [
    'front of the window box with the water bullet gun',
    'the boxed water bullet gun from the front',
    'another front view of the water bullet gun box',
    'the water bullet gun in its window box',
  ],
  'dinosaur-figure-set': [
    'dinosaur figures beside the mesh bag',
    'overhead view of the dinosaur figures and mesh bag',
    'the figures and mesh bag from above',
    'another overhead view of the dinosaur figures and bag',
  ],
  'battery-bubble-gun': [
    'bubble gun and solution bottle out of the box',
    'the gun with the solution bottle on its side',
    'the gun and upright solution bottle with the box open',
    'the gun and solution bottle in front of the closed box',
  ],
  'mini-handheld-fan': [
    'front view of the small handheld fans',
    'the handheld fans straight on',
    'another front view of the mini fans',
    'lower front angle of the handheld fans',
  ],
  'hungry-turtle-game': [
    'green tray with colorful turtle pieces and yellow balls',
    'three-quarter view of the tray, turtle pieces, and yellow balls',
    'another angle of the tray with turtle pieces and yellow balls',
  ],
};

/** Each photo starts with the product name and says what that shot shows. */
export function productPhotoAlt(
  product: Pick<Product, 'title' | 'slug' | 'altDetail'>,
  index: number,
): string {
  const detail = PHOTO_ALTS[product.slug]?.[index] ?? (index <= 0 ? product.altDetail : undefined);
  return detail ? `${product.title} - ${detail}` : product.title;
}

/** Path with no trailing slash. The homepage stays "/". */
export function canonicalPath(path: string): string {
  const withLeading = path.startsWith('/') ? path : `/${path}`;
  if (withLeading === '/') return '/';
  return withLeading.replace(/\/+$/, '') || '/';
}

/** Absolute page URL. Root is https://host/; every other path has no trailing slash. */
/** Canonical origin. www is folded onto the bare host. */
export function canonicalOrigin(siteUrl: string): string {
  return siteUrl.replace(/\/+$/, '').replace(/^(https?:\/\/)www\./i, '$1');
}

export function absolutePageUrl(siteUrl: string, path: string): string {
  const origin = canonicalOrigin(siteUrl);
  const canon = canonicalPath(path);
  return canon === '/' ? `${origin}/` : `${origin}${canon}`;
}

function absoluteAsset(siteUrl: string, src: string): string {
  const origin = siteUrl.replace(/\/+$/, '');
  if (/^https?:\/\//i.test(src)) return src;
  return `${origin}${src.startsWith('/') ? src : `/${src}`}`;
}

/** Flat delivery charge. Free delivery over Rs 3,500 is a cart rule; Google only accepts a MonetaryAmount here. */
function shippingRateValue(): number {
  const raw = config.deliveryCharges.trim();
  const parsed = Number(raw.replace(/[^0-9.]/g, ''));
  if (!raw || /^todo\b/i.test(raw) || !Number.isFinite(parsed) || parsed < 0) return 250;
  return parsed;
}

function isoUtcDate(now: Date, yearsAhead = 0): string {
  const date = new Date(Date.UTC(now.getUTCFullYear() + yearsAhead, now.getUTCMonth(), now.getUTCDate()));
  return date.toISOString().slice(0, 10);
}

function merchantReturnPolicy(siteUrl: string) {
  return {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'PK',
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: 7,
    returnMethod: 'https://schema.org/ReturnByMail',
    returnFees: 'https://schema.org/FreeReturn',
    merchantReturnLink: absolutePageUrl(siteUrl, '/return-policy'),
    description: '7-day replacement for transit damage',
  };
}

function offerShippingDetails() {
  return {
    '@type': 'OfferShippingDetails',
    shippingDestination: {
      '@type': 'DefinedRegion',
      addressCountry: 'PK',
    },
    shippingRate: {
      '@type': 'MonetaryAmount',
      value: shippingRateValue(),
      currency: 'PKR',
    },
    deliveryTime: {
      '@type': 'ShippingDeliveryTime',
      handlingTime: {
        '@type': 'QuantitativeValue',
        minValue: 0,
        maxValue: 1,
        unitCode: 'DAY',
      },
      transitTime: {
        '@type': 'QuantitativeValue',
        minValue: 1,
        maxValue: 5,
        unitCode: 'DAY',
      },
    },
  };
}

export function productJsonLd(product: Product, siteUrl: string) {
  const photos = [product.image, ...product.galleryImages.filter((src) => src !== product.image)];
  const description = product.shortDescription || product.fullDescription;
  const pricedOn = new Date();
  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    ...(product.oldName ? { alternateName: product.oldName } : {}),
    description,
    image: photos.map((src) => absoluteAsset(siteUrl, src)),
    ...(product.id ? { sku: product.id } : {}),
    brand: { '@id': organizationId(siteUrl) },
    offers: {
      '@type': 'Offer',
      url: absolutePageUrl(siteUrl, `/products/${product.slug}`),
      priceCurrency: 'PKR',
      price: String(product.price),
      validFrom: isoUtcDate(pricedOn),
      priceValidUntil: isoUtcDate(pricedOn, 1),
      availability: product.inStock && product.stock > 0
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      shippingDetails: offerShippingDetails(),
      hasMerchantReturnPolicy: merchantReturnPolicy(siteUrl),
      seller: { '@id': organizationId(siteUrl) },
    },
  };
  const nodes: Record<string, unknown>[] = [
    productLd,
    breadcrumbJsonLd(siteUrl, [
      { name: 'Home', path: '/' },
      { name: product.categoryName, path: `/category/${product.category}` },
      { name: product.title, path: `/products/${product.slug}` },
    ]),
  ];
  if (product.faqs && product.faqs.length > 0) {
    nodes.push(faqPageFrom(product.faqs));
  }
  return nodes;
}

export function organizationId(siteUrl: string): string {
  return `${canonicalOrigin(siteUrl)}/#organization`;
}

/** One linked graph for every page. OnlineStore, not LocalBusiness. PostalAddress is city and country only. */
export function organizationJsonLd(siteUrl: string) {
  const origin = canonicalOrigin(siteUrl);
  const id = organizationId(siteUrl);
  const sameAs = officialProfiles().map((profile) => profile.url);
  const store: Record<string, unknown> = {
    '@type': 'OnlineStore',
    '@id': id,
    name: 'A & S Toys',
    alternateName: ['A&S Toys', 'AS Toys', 'A and S Toys', 'Usmani Toys'],
    url: `${origin}/`,
    logo: absoluteAsset(siteUrl, '/images/logo.png'),
    telephone: '+92-331-7676995',
    email: config.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Karachi',
      addressRegion: 'Sindh',
      addressCountry: 'PK',
    },
    areaServed: [
      { '@type': 'City', name: 'Karachi' },
      { '@type': 'Country', name: 'Pakistan' },
    ],
    disambiguatingDescription:
      'Pakistani toy shop based in Karachi that sells its own A & S toys at usmanitoys.com',
    hasMerchantReturnPolicy: merchantReturnPolicy(siteUrl),
  };
  if (config.googleBusinessProfileUrl) store.hasMap = config.googleBusinessProfileUrl;
  if (sameAs.length) store.sameAs = sameAs;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      store,
      {
        '@type': 'WebSite',
        name: 'A & S Toys',
        alternateName: ['A&S Toys', 'usmanitoys.com'],
        url: `${origin}/`,
        publisher: { '@id': id },
      },
    ],
  };
}

export function breadcrumbJsonLd(siteUrl: string, crumbs: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absolutePageUrl(siteUrl, crumb.path),
    })),
  };
}

export function categoryItemListJsonLd(
  siteUrl: string,
  name: string,
  products: { title: string; slug: string }[],
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: product.title,
      url: absolutePageUrl(siteUrl, `/products/${product.slug}`),
    })),
  };
}

function faqPageFrom(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}

/** ItemList plus Home > category. */
export function categoryPageJsonLd(
  siteUrl: string,
  category: { name: string; slug: string },
  products: { title: string; slug: string }[],
) {
  const nodes: Record<string, unknown>[] = [
    breadcrumbJsonLd(siteUrl, [
      { name: 'Home', path: '/' },
      { name: category.name, path: `/category/${category.slug}` },
    ]),
    categoryItemListJsonLd(siteUrl, category.name, products),
  ];
  const faqs = categoryFaqs(category.slug);
  if (faqs.length) nodes.push(faqPageFrom(faqs));
  return nodes;
}

/** Home > Shop, plus every catalog product. */
export function shopJsonLd(siteUrl: string, products: { title: string; slug: string }[]) {
  return [
    breadcrumbJsonLd(siteUrl, [
      { name: 'Home', path: '/' },
      { name: 'Shop', path: '/shop' },
    ]),
    categoryItemListJsonLd(siteUrl, SHOP_H1, products),
  ];
}

/** Home > Contact. OnlineStore only. PostalAddress is city and country only. */
export function contactJsonLd(siteUrl: string) {
  return [
    breadcrumbJsonLd(siteUrl, [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ]),
  ];
}

function faqPageJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}

function howToOrderJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to order from A & S Toys',
    step: ORDER_STEPS.map((text, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      text,
    })),
  };
}

/** Store and website live in organizationJsonLd. The homepage does not repeat them. */
export function homeJsonLd(_siteUrl: string) {
  return [];
}

/** FAQ and order steps live on /about, so this schema is only emitted there. */
export function aboutPageJsonLd(siteUrl: string) {
  return [
    breadcrumbJsonLd(siteUrl, [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ]),
    faqPageJsonLd(),
    howToOrderJsonLd(),
  ];
}

/** Home > Return policy. The window stays a 7-day replacement for transit damage. */
export function returnPolicyJsonLd(siteUrl: string) {
  return [
    breadcrumbJsonLd(siteUrl, [
      { name: 'Home', path: '/' },
      { name: RETURN_POLICY_H1, path: '/return-policy' },
    ]),
  ];
}
