import fs from 'node:fs';
import path from 'node:path';
import { assertBrandCopy, assertLandingPrices, assertNoTrailingSlash, assertPrerenderTrust } from './content-checks';
import { loadEnv } from 'vite';
import { LANDINGS, categoryGuideLinks, guidesForProduct, landingJsonLd, landingProducts, pricesCheckedLabel, shopGuideLinks } from '../src/data/landings';
import { categorySummaries, findProduct, rupees } from '../src/lib/money';
import { ABOUT_FEATURED_SLUGS, CATEGORIES, PRODUCTS, relatedProducts } from '../src/data/products';
import { config, deliveryFactLines } from '../src/config';
import {
  ABOUT_DESCRIPTION,
  ABOUT_TITLE,
  CONTACT_DESCRIPTION,
  CONTACT_H1,
  CONTACT_TITLE,
  HOME_DESCRIPTION,
  HOME_TITLE,
  SHOP_DESCRIPTION,
  SHOP_H1,
  SHOP_TITLE,
  absolutePageUrl,
  aboutPageJsonLd,
  canonicalPath,
  categoryDescription,
  categoryHeading,
  categoryTitle,
  categoryPageJsonLd,
  contactJsonLd,
  organizationJsonLd,
  productDescription,
  productJsonLd,
  productPhotoAlt,
  productTitle,
  shopJsonLd,
} from '../src/lib/seo';
import { officialProfiles } from '../src/config';
import { HOME_FAQS, ORDER_STEPS, SHOP } from '../src/data/homeFaq';

const env = loadEnv('production', process.cwd(), '');
const siteUrl = (env.VITE_SITE_URL || 'https://usmanitoys.com').replace(/\/$/, '');
const verification = env.VITE_GOOGLE_SITE_VERIFICATION || '';
const phone = env.VITE_SHOP_PHONE || config.phone;
const phoneTel = config.phoneTel;
const whatsappPhone = config.whatsappPhone;
const whatsappUrl = `https://wa.me/${config.whatsappNumber}`;
const address = env.VITE_SHOP_ADDRESS || '';
function moneyLabel(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || /^todo\b/i.test(trimmed)) return trimmed;
  if (/rs\.?\s*\d/i.test(trimmed)) return trimmed;
  const amount = Number(trimmed.replace(/[^0-9.]/g, ''));
  if (Number.isFinite(amount)) return `Rs. ${amount.toLocaleString('en-PK')}`;
  return trimmed;
}

const exchangePolicy = (env.VITE_EXCHANGE_POLICY || '').trim() || config.exchangePolicy || SHOP.returns;
const deliveryCharges = moneyLabel((env.VITE_DELIVERY_CHARGES || '').trim() || config.deliveryCharges);
const courier = (env.VITE_COURIER || '').trim() || config.courier || SHOP.courier;

const dist = path.resolve('dist');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

function esc(value: string): string {
  return value.replace(/[&<>"']/g, (char) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] || char
  ));
}

function render(opts: { title: string; description: string; urlPath: string; body: string; image?: string; jsonLd?: unknown; robots?: string }): string {
  const canonicalHref = absolutePageUrl(siteUrl, opts.urlPath);
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(opts.title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${esc(opts.description)}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${esc(opts.title)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${esc(opts.description)}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${esc(opts.title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${esc(opts.description)}" />`
  );

  const image = opts.image
    ? (opts.image.startsWith('http') ? opts.image : `${siteUrl}${opts.image.startsWith('/') ? opts.image : `/${opts.image}`}`)
    : '';
  const head = [
    `<link rel="canonical" href="${esc(canonicalHref)}" />`,
    `<meta property="og:url" content="${esc(canonicalHref)}" />`,
    `<meta property="og:locale" content="en_PK" />`,
    `<meta name="twitter:title" content="${esc(opts.title)}" />`,
    `<meta name="twitter:description" content="${esc(opts.description)}" />`,
    `<meta name="robots" content="${esc(opts.robots || 'max-image-preview:large')}" />`,
    `<link rel="alternate" type="text/plain" href="${esc(absolutePageUrl(siteUrl, '/llms.txt'))}" title="llms.txt" />`,
    image ? `<meta property="og:image" content="${esc(image)}" />` : '',
    verification ? `<meta name="google-site-verification" content="${esc(verification)}" />` : '',
    `<script type="application/ld+json">${JSON.stringify(organizationJsonLd(siteUrl)).replace(/</g, '\\u003c')}</script>`,
    opts.jsonLd
      ? `<script type="application/ld+json">${JSON.stringify(opts.jsonLd).replace(/</g, '\\u003c')}</script>`
      : '',
  ].filter(Boolean).join('\n    ');

  html = html.replace('</head>', `    ${head}\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${opts.body}</div>`);
  const noscript = `<noscript><p>${esc(SHOP.brand)} is a toy shop in ${esc(SHOP.city)}, ${esc(SHOP.country)}. ${esc(SHOP.noWalkIn)} Call ${esc(SHOP.phone)}. WhatsApp ${esc(SHOP.whatsapp)}. Email ${esc(SHOP.email)}. ${esc(SHOP.returns)} Delivery is ${esc(SHOP.deliveryFee)}, free over ${esc(SHOP.freeOver)}, in ${esc(SHOP.deliveryTime)}. Courier: ${esc(SHOP.courier)}.</p><ul>${PRODUCTS.map((product) => `<li><a href="/products/${esc(product.slug)}">${esc(product.title)}</a></li>`).join('')}</ul></noscript>`;
  html = html.replace('</body>', `  ${noscript}\n  </body>`);
  return html;
}

function writePage(urlPath: string, html: string) {
  const canon = canonicalPath(urlPath);
  const rel = canon === '/' ? 'index.html' : path.join(canon.replace(/^\//, ''), 'index.html');
  const file = path.join(dist, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

function productList(products: typeof PRODUCTS): string {
  return `<ul>${products.map((product) => (
    `<li><a href="/products/${esc(product.slug)}">${esc(product.title)}</a> — Rs. ${product.price.toLocaleString('en-PK')} PKR</li>`
  )).join('')}</ul>`;
}

function namedLinks(items: { href: string; name: string }[]): string {
  return `<ul>${items.map((item) => `<li><a href="${esc(item.href)}">${esc(item.name)}</a></li>`).join('')}</ul>`;
}

const catalogIndex = `<section><h2>All toys</h2><p>Categories</p><ul>${CATEGORIES.map((category) => `<li><a href="/category/${esc(category.slug)}">${esc(category.name)}</a></li>`).join('')}</ul><p>Products</p><ul>${PRODUCTS.map((product) => `<li><a href="/products/${esc(product.slug)}">${esc(product.title)}</a></li>`).join('')}</ul></section>`;
const aboutFacts = `<section><h2>About A &amp; S Toys</h2><p>${esc(SHOP.brand)} is a ${esc(SHOP.city)} toy shop. ${esc(SHOP.noWalkIn)} Prices from ${esc(SHOP.priceFrom)}.</p><p>Delivery is ${esc(SHOP.deliveryFee)}, free over ${esc(SHOP.freeOver)}, in ${esc(SHOP.deliveryTime)}, via ${esc(SHOP.courier)}. ${esc(SHOP.payment)}</p><p>${esc(SHOP.returns)} Call ${esc(SHOP.phone)}. WhatsApp ${esc(SHOP.whatsapp)}. ${esc(SHOP.email)}.</p></section>`;
const aboutFaqs = HOME_FAQS.map((faq) => `<details><summary>${esc(faq.question)}</summary><p>${esc(faq.answer)}</p></details>`).join('');
const aboutOrder = `<h2>How to order from A &amp; S Toys</h2><ol>${ORDER_STEPS.map((step) => `<li>${esc(step)}</li>`).join('')}</ol>`;
const toyGuides = `<h2>Toy guides</h2><ul>${LANDINGS.filter((page) => page.path !== '/toys-for-kids-pakistan').map((page) => `<li><a href="${esc(page.path)}">${esc(page.navLabel)}</a></li>`).join('')}</ul>`;

const aboutFeatured = ABOUT_FEATURED_SLUGS.map((slug) => {
  const product = PRODUCTS.find((item) => item.slug === slug);
  if (!product) throw new Error(`Missing about-page product: ${slug}`);
  return product;
});

const trust = `<ul>
  <li>Call: <a href="tel:${esc(phoneTel)}">${esc(phone)}</a></li>
  <li>WhatsApp: <a href="${esc(whatsappUrl)}">${esc(whatsappPhone)}</a></li>${address ? `\n  <li>Address: ${esc(address)}</li>` : ''}
  <li>7-day exchange: ${esc(exchangePolicy)}</li>
  <li>Delivery charges: ${esc(deliveryCharges)}. Free over ${esc(SHOP.freeOver)}. ${esc(SHOP.deliveryTime)}.</li>
  <li>Courier: ${esc(courier)}</li>
</ul>`;

writePage('/', render({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  urlPath: '/',
  body: `<main><h1>${esc(HOME_TITLE)}</h1><p>A &amp; S Toys serves Karachi and delivers across Pakistan. Order with cash on delivery or on WhatsApp. No walk-in address is listed.</p><p>${esc(HOME_DESCRIPTION)}</p><p><a href="/about">About &amp; FAQ</a></p><p><a href="/kids-mic-speaker-price-pakistan">Kids mic and speaker price in Pakistan</a></p><p><a href="/toys-for-kids-pakistan">See the full range we sell in Pakistan</a></p><h2>Toy guides</h2><ul>${LANDINGS.map((page) => `<li><a href="${esc(page.path)}">${esc(page.navLabel)}</a></li>`).join('')}</ul>${trust}</main>`,
}));

writePage('/shop', render({
  title: SHOP_TITLE,
  description: SHOP_DESCRIPTION,
  urlPath: '/shop',
  jsonLd: shopJsonLd(siteUrl, PRODUCTS),
  body: `<main><nav><a href="/">Home</a> / <a href="/shop">Shop</a></nav><h1>${esc(SHOP_H1)}</h1><p>${esc(SHOP_DESCRIPTION)}</p><h2>Guides</h2><ul>${shopGuideLinks().map((guide) => `<li><a href="${esc(guide.href)}">${esc(guide.label)}</a></li>`).join('')}</ul>${productList(PRODUCTS)}</main>`,
}));

writePage('/about', render({
  title: ABOUT_TITLE,
  description: ABOUT_DESCRIPTION,
  urlPath: '/about',
  jsonLd: aboutPageJsonLd(),
  body: `<main><h1>About A &amp; S Toys Shop, Karachi</h1><p>A &amp; S Toys is a toy shop in Karachi that sells its own A &amp; S toys online and delivers them across Pakistan. There is no walk-in counter. Shop prices are from Rs 300.</p><h2>Who we are</h2><p>A &amp; S Toys is a toy shop in Karachi. It sells its own A &amp; S toys online at usmanitoys.com.</p>${officialProfiles().length ? `<h2>Official profiles</h2><ul>${officialProfiles().map((profile) => `<li><a href="${esc(profile.url)}">${esc(profile.label)}</a></li>`).join('')}</ul>` : ''}<p><a href="/shop">Shop toys from Rs 300</a></p><p><a href="/shop">Shop all toys</a></p><ul>${aboutFeatured.map((product) => `<li><a href="/products/${esc(product.slug)}">${esc(product.title)}</a></li>`).join('')}</ul><p><a href="/return-policy">Return and replacement policy</a></p>${aboutFacts}<h2>Questions</h2>${aboutFaqs}${aboutOrder}${toyGuides}${catalogIndex}${trust}</main>`,
}));

writePage('/contact', render({
  title: CONTACT_TITLE,
  description: CONTACT_DESCRIPTION,
  urlPath: '/contact',
  jsonLd: contactJsonLd(siteUrl),
  body: `<main><nav><a href="/">Home</a> / <a href="/contact">Contact</a></nav><h1>${esc(CONTACT_H1)}</h1><p>We have been sourcing toys for wholesalers for more than 10 years. Tell us what you need and we will get back to you.</p><p>A &amp; S Toys serves Karachi and delivers across Pakistan. Website orders are cash on delivery, and you can order on WhatsApp. No walk-in address is listed.</p><p>Email <a href="mailto:${esc(config.email)}">${esc(config.email)}</a>. Call <a href="tel:${esc(phoneTel)}">${esc(phone)}</a>. WhatsApp <a href="${esc(whatsappUrl)}">${esc(whatsappPhone)}</a>.</p><p><a href="/shop">Shop all toys</a></p></main>`,
}));

for (const category of CATEGORIES) {
  const items = PRODUCTS.filter((product) => product.category === category.slug);
  const guides = categoryGuideLinks(category.slug);
  writePage(`/category/${category.slug}`, render({
    title: categoryTitle(category.slug),
    description: categoryDescription(category.slug),
    urlPath: `/category/${category.slug}`,
    jsonLd: categoryPageJsonLd(siteUrl, category, items),
    body: `<main><nav><a href="/">Home</a> / <a href="/category/${esc(category.slug)}">${esc(category.name)}</a></nav><h1>${esc(categoryHeading(category.slug))}</h1><p>${esc(category.description)}</p><p><a href="/toys-for-kids-pakistan">See this shelf beside the rest of the shop</a></p>${guides.length ? `<p>Guides: ${guides.map((guide) => `<a href="${esc(guide.href)}">${esc(guide.label)}</a>`).join(', ')}</p>` : ''}${productList(items)}</main>`,
  }));
}

function renderLandingBody(page: (typeof LANDINGS)[number]): string {
  const linked = landingProducts(page);
  const crumbs = page.breadcrumb ?? [
    { name: 'Home', path: '/' },
    { name: page.h1, path: page.path },
  ];
  const related = (page.related ?? [])
    .map((path) => LANDINGS.find((item) => item.path === path))
    .filter((item): item is (typeof LANDINGS)[number] => Boolean(item));
  const sections = (page.sections ?? []).map((section) => {
    const table = section.table
      ? `<table><caption>${esc(section.table.caption)}</caption><thead><tr>${section.table.columns.map((column) => `<th>${esc(column)}</th>`).join('')}</tr></thead><tbody>${section.table.rows.map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
      : '';
    const prices = section.priceTable
      ? `<table><caption>A &amp; S Toys prices from the catalog</caption><thead><tr><th>Product</th><th>Price</th><th>Page</th></tr></thead><tbody>${section.priceTable.map((slug) => {
        const product = findProduct(slug);
        return `<tr><td>${esc(product.title)}</td><td>${esc(rupees(product.price))}</td><td><a href="/products/${esc(product.slug)}">View</a></td></tr>`;
      }).join('')}</tbody></table>`
      : '';
    const photos = (section.productSlugs ?? []).map((slug) => {
      const product = findProduct(slug);
      return `<figure><img src="${esc(product.image)}" alt="${esc(productPhotoAlt(product, 0))}" /><figcaption><a href="/products/${esc(product.slug)}">${esc(product.title)}</a> ${esc(rupees(product.price))}</figcaption></figure>`;
    }).join('');
    const cards = section.categoryCards
      ? `<div>${categorySummaries().map((card) => `<a href="${esc(card.href)}">${esc(card.name)}: ${card.count} ${card.count === 1 ? 'toy' : 'toys'}, from ${esc(rupees(card.cheapest))}</a>`).join('')}</div>`
      : '';
    const links = section.links
      ? `<ul>${section.links.map((link) => `<li><a href="${esc(link.href)}">${esc(link.label)}</a></li>`).join('')}</ul>`
      : '';
    return `<section><h2>${esc(section.heading)}</h2>${(section.paragraphs ?? []).map((paragraph) => `<p>${esc(paragraph)}</p>`).join('')}${section.list ? `<ul>${section.list.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}${table}${prices}${photos}${cards}${links}</section>`;
  }).join('');
  return `<main><nav>${crumbs.map((crumb) => `<a href="${esc(crumb.path)}">${esc(crumb.name)}</a>`).join(' / ')}</nav><h1>${esc(page.h1)}</h1>${page.intro ? `<p>${esc(page.intro)}</p>` : ''}${page.updated ? `<p>${esc(pricesCheckedLabel(page.updated))}</p>` : ''}${page.paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('')}${sections}<h2>Questions</h2>${page.faqs.map((faq) => `<section><h3>${esc(faq.question)}</h3><p>${esc(faq.answer)}</p></section>`).join('')}${related.length ? `<h2>Related guides</h2><ul>${related.map((item) => `<li><a href="${esc(item.path)}">${esc(item.navLabel)}</a></li>`).join('')}</ul>` : ''}<h2>Toys on this page</h2><ul>${linked.map((product) => `<li><a href="/products/${esc(product.slug)}">${esc(product.title)}</a></li>`).join('')}</ul></main>`;
}

for (const page of LANDINGS) {
  writePage(page.path, render({
    title: page.title,
    description: page.description,
    urlPath: page.path,
    jsonLd: landingJsonLd(page, siteUrl),
    body: renderLandingBody(page),
  }));
}

const factList = `<ul>${deliveryFactLines().map((line) => `<li>${esc(line)}</li>`).join('')}</ul>`;

for (const product of PRODUCTS) {
  writePage(`/products/${product.slug}`, render({
    title: productTitle(product),
    description: productDescription(product),
    urlPath: `/products/${product.slug}`,
    image: product.image,
    jsonLd: productJsonLd(product, siteUrl),
    body: `<article><h1>${esc(product.title)}</h1><p>Rs. ${product.price.toLocaleString('en-PK')} PKR</p>${factList}<p><a href="/order/${esc(product.slug)}">Order this toy (COD)</a></p>${factList}<img src="${esc(product.image)}" alt="${esc(productPhotoAlt(product, 0))}" />${product.galleryImages.map((src, index) => `<img src="${esc(src)}" alt="${esc(productPhotoAlt(product, index + 1))}" />`).join('')}${product.lead ? `<p>${esc(product.lead)}</p>` : ''}<p>${esc(product.shortDescription)}</p><p>${esc(product.fullDescription)}</p>${product.faqs?.length ? `<h2>Questions</h2>${product.faqs.map((faq) => `<details><summary>${esc(faq.question)}</summary><p>${esc(faq.answer)}</p></details>`).join('')}` : ''}<p><a href="/category/${esc(product.category)}">${esc(product.categoryName)}</a></p>${guidesForProduct(product.slug).length ? `<p>Guides: ${guidesForProduct(product.slug).map((guide) => `<a href="${esc(guide.href)}">${esc(guide.label)}</a>`).join(', ')}</p>` : ''}<h2>Related toys</h2>${namedLinks(relatedProducts(product).map((item) => ({ href: `/products/${item.slug}`, name: item.title })))}</article>`,
  }));
}

for (const product of PRODUCTS) {
  writePage(`/order/${product.slug}`, render({
    title: `Order ${product.title} (COD) | A & S Toys`,
    description: `Cash on delivery for ${product.title}, quantity 1, at Rs. ${product.price.toLocaleString('en-PK')}.`,
    urlPath: `/order/${product.slug}`,
    robots: 'noindex',
    body: `<main><h1>Order this toy (COD)</h1><p>${esc(product.title)}</p><p>Quantity 1. Catalog price Rs. ${product.price.toLocaleString('en-PK')} PKR.</p>${factList}<p>Required: full name, phone, street address, and city. City defaults to Karachi. Optional: email and notes. Cash on delivery is the default payment.</p><p>We will confirm on WhatsApp or phone.</p><p><a href="/products/${esc(product.slug)}">Back to ${esc(product.title)}</a></p></main>`,
  }));
}

writePage('/return-policy', render({
  title: 'Return and replacement policy | A & S Toys',
  description: '7-day replacement for a wrong item or transit damage. Claim with photos on WhatsApp. No walk-in address. Return shipping is not promised free.',
  urlPath: '/return-policy',
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: 'Return and replacement policy', item: `${siteUrl}/return-policy` },
      ],
    },
  ],
  body: `<main><nav><a href="/">Home</a> / <a href="/return-policy">Return and replacement policy</a></nav><h1>Return and replacement policy</h1><p>A &amp; S Toys offers a 7-day replacement for a wrong item or transit damage. Claim with photos on WhatsApp ${esc(config.whatsappPhone)}. No walk-in address is listed.</p><h2>What is covered</h2><ul><li>A wrong item, different from what was ordered.</li><li>Transit damage.</li><li>The claim window is 7 days.</li></ul><h2>How to claim</h2><p>Send photos of the item on WhatsApp ${esc(config.whatsappPhone)}. There is no walk-in address.</p><p><a href="${esc(whatsappUrl)}">WhatsApp ${esc(config.whatsappPhone)}</a></p><h2>Shipping and payment</h2><p>Cash on delivery is the default payment.</p>${factList}<p>This is a replacement for a wrong item or transit damage. It is not a promise of free return shipping.</p></main>`,
}));

const urls = [
  '/',
  '/shop',
  '/about',
  '/contact',
  '/return-policy',
  ...CATEGORIES.map((category) => `/category/${category.slug}`),
  ...LANDINGS.map((page) => page.path),
  ...PRODUCTS.map((product) => `/products/${product.slug}`),
];

const notFound = render({
  title: 'Page not found | A & S Toys',
  description: 'That page is not on A & S Toys.',
  urlPath: '/404.html',
  body: '<main><h1>Page not found</h1><p><a href="/">Back home</a></p></main>',
}).replaceAll('content="max-image-preview:large"', 'content="noindex"');
fs.writeFileSync(path.join(dist, '404.html'), notFound);

function imageSitemapBlock(urlPath: string, images: { src: string; title: string }[]): string {
  const loc = absolutePageUrl(siteUrl, urlPath);
  const tags = images.map((image) => `    <image:image><image:loc>${absolutePageUrl(siteUrl, image.src)}</image:loc><image:title>${esc(image.title)}</image:title></image:image>`).join('\n');
  return `  <url><loc>${loc}</loc>\n${tags}\n  </url>`;
}

const pageUrls = urls.filter((urlPath) => !urlPath.startsWith('/products/'));
const productUrls = PRODUCTS.map((product) => imageSitemapBlock(`/products/${product.slug}`, [
  { src: product.image, title: productPhotoAlt(product, 0) },
  ...product.galleryImages.map((src, index) => ({ src, title: productPhotoAlt(product, index + 1) })),
]));
const extraUrls = ['/llms.txt', '/llms-full.txt', '/.well-known/llms.txt'];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pageUrls.map((urlPath) => {
  const landing = LANDINGS.find((page) => page.path === urlPath);
  const lastmod = landing?.updated ? `<lastmod>${landing.updated}</lastmod>` : '';
  return `  <url><loc>${absolutePageUrl(siteUrl, urlPath)}</loc>${lastmod}</url>`;
}).join('\n')}
${productUrls.join('\n')}
${extraUrls.map((urlPath) => `  <url><loc>${absolutePageUrl(siteUrl, urlPath)}</loc></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);

const bots = ['GPTBot', 'Google-Extended', 'ClaudeBot', 'PerplexityBot', 'Applebot-Extended', 'CCBot', 'cohere-ai', 'Amazonbot', 'FacebookBot', 'Bytespider'];
const robots = [
  'User-agent: *',
  'Allow: /',
  '',
  ...bots.flatMap((bot) => [`User-agent: ${bot}`, 'Allow: /', '']),
  `Sitemap: ${siteUrl}/sitemap.xml`,
  '',
].join('\n');
fs.writeFileSync(path.join(dist, 'robots.txt'), robots);

const llms = [
  `# ${SHOP.brand}`,
  '',
  `${SHOP.brand} is a ${SHOP.city} toy shop selling A & S toys from ${SHOP.priceFrom}, with cash on delivery and delivery across ${SHOP.country} in ${SHOP.deliveryTime}.`,
  '',
  'A & S Toys is a Pakistani toy shop based in Karachi. It sells its own A & S toys online at usmanitoys.com.',
  ...officialProfiles().map((profile) => `${profile.label}: ${profile.url}`),
  '',
  `Website: ${SHOP.url}`,
  `About, FAQ, and all toys: ${SHOP.url}/about`,
  `Contact and wholesale: ${SHOP.url}/contact`,
  `Return policy: ${SHOP.url}/return-policy`,
  `Phone: ${SHOP.phone}`,
  `WhatsApp: ${SHOP.whatsapp}`,
  `Email: ${SHOP.email}`,
  SHOP.noWalkIn,
  `Delivery: ${SHOP.deliveryFee}, free over ${SHOP.freeOver}, ${SHOP.deliveryTime}, ${SHOP.courier}.`,
  `Payment: ${SHOP.payment}`,
  `Returns: ${SHOP.returns}`,
  '',
  '## Guides',
  ...LANDINGS.map((page) => `- ${page.h1}: ${SHOP.url}${page.path}`),
  '',
  '## Products',
  ...PRODUCTS.map((product) => `- ${product.title} (${product.price} PKR): ${SHOP.url}/products/${product.slug}`),
  '',
  '## Questions',
  ...HOME_FAQS.flatMap((faq) => [`Q: ${faq.question}`, `A: ${faq.answer}`, '']),
  '## Target queries',
  '- A & S kitchen set',
  '- A & S building blocks',
  '- building blocks set Pakistan',
  '- kitchen set toys Pakistan',
  '- toys online Karachi',
  '- toys with COD Pakistan',
  '',
].join('\n');
const llmsFull = `${llms}\n## How to order\n${ORDER_STEPS.map((step, index) => `${index + 1}. ${step}`).join('\n')}\n`;
for (const [rel, body] of [
  ['llms.txt', llms],
  ['llms-full.txt', llmsFull],
  [path.join('.well-known', 'llms.txt'), llms],
] as const) {
  const out = path.join(dist, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, body);
  const pub = path.join('public', rel);
  fs.mkdirSync(path.dirname(pub), { recursive: true });
  fs.writeFileSync(pub, body);
}

const htaccess = path.resolve('public/.htaccess');
if (fs.existsSync(htaccess)) {
  fs.copyFileSync(htaccess, path.join(dist, '.htaccess'));
}

assertLandingPrices();
assertBrandCopy(dist);
assertNoTrailingSlash(dist);
assertPrerenderTrust(dist);
console.log(`Prerendered ${urls.length} sitemap routes plus ${PRODUCTS.length} order pages, 404.html, sitemap.xml, robots.txt, llms.txt, .htaccess`);
