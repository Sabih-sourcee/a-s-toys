import fs from 'node:fs';
import path from 'node:path';
import { assertBrandCopy, assertLandingPrices, assertNoTodoPlaceholders, assertNoTrailingSlash, assertWavePricePages } from './content-checks';
import { loadEnv } from 'vite';
import { LANDINGS, categoryGuideLinks, guidesForProduct, landingJsonLd, landingProducts, pricesCheckedLabel, shopGuideLinks } from '../src/data/landings';
import { categorySummaries, findProduct, rupees } from '../src/lib/money';
import { ABOUT_FEATURED_SLUGS, CATEGORIES, PRODUCTS, relatedProducts } from '../src/data/products';
import { config } from '../src/config';
import {
  ABOUT_DESCRIPTION,
  ABOUT_TITLE,
  CONTACT_DESCRIPTION,
  CONTACT_H1,
  CONTACT_TITLE,
  HOME_DESCRIPTION,
  HOME_TITLE,
  RETURN_POLICY_DESCRIPTION,
  RETURN_POLICY_H1,
  RETURN_POLICY_TITLE,
  SHOP_DESCRIPTION,
  SHOP_H1,
  SHOP_TITLE,
  absolutePageUrl,
  aboutPageJsonLd,
  canonicalPath,
  categoryDescription,
  categoryFaqs,
  categoryHeading,
  categoryIntro,
  categoryPrimaryGuide,
  categoryTitle,
  categoryPageJsonLd,
  contactJsonLd,
  organizationJsonLd,
  productDescription,
  productJsonLd,
  productPhotoAlt,
  productTitle,
  returnPolicyJsonLd,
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

function copyOrDefault(raw: string | undefined, fallback: string): string {
  const value = (raw ?? '').trim();
  if (!value || /^TODO:/i.test(value)) return fallback;
  return value;
}

/** Trust copy must say "Rs 250", not a bare number, when the env var is empty or a TODO. */
function deliveryChargeCopy(raw: string | undefined): string {
  const value = copyOrDefault(raw, SHOP.deliveryFee);
  if (/^Rs\b/i.test(value)) return value;
  if (/^\d+(?:\.\d+)?$/.test(value)) return `Rs ${Number(value).toLocaleString('en-PK')}`;
  return value;
}

const exchangePolicy = copyOrDefault(env.VITE_EXCHANGE_POLICY, config.exchangePolicy);
const deliveryCharges = deliveryChargeCopy(env.VITE_DELIVERY_CHARGES);
const courier = copyOrDefault(env.VITE_COURIER, config.courier);

const dist = path.resolve('dist');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

function esc(value: string): string {
  return value.replace(/[&<>"']/g, (char) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] || char
  ));
}

function render(opts: { title: string; description: string; urlPath: string; body: string; image?: string; jsonLd?: unknown }): string {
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
  html = html.replace(
    /<meta property="og:image" content="[^"]*"\s*\/?>/,
    ''
  );
  html = html.replace(
    /<meta name="twitter:image" content="[^"]*"\s*\/?>/,
    ''
  );

  const image = opts.image
    ? (opts.image.startsWith('http') ? opts.image : `${siteUrl}${opts.image.startsWith('/') ? opts.image : `/${opts.image}`}`)
    : `${siteUrl}/images/logo.png`;
  const head = [
    `<link rel="canonical" href="${esc(canonicalHref)}" />`,
    `<meta property="og:url" content="${esc(canonicalHref)}" />`,
    `<meta property="og:locale" content="en_PK" />`,
    `<meta name="twitter:title" content="${esc(opts.title)}" />`,
    `<meta name="twitter:description" content="${esc(opts.description)}" />`,
    `<meta name="robots" content="max-image-preview:large" />`,
    `<link rel="alternate" type="text/plain" href="${esc(absolutePageUrl(siteUrl, '/llms.txt'))}" title="llms.txt" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    verification ? `<meta name="google-site-verification" content="${esc(verification)}" />` : '',
    `<script type="application/ld+json">${JSON.stringify(organizationJsonLd(siteUrl)).replace(/</g, '\\u003c')}</script>`,
    opts.jsonLd
      ? `<script type="application/ld+json">${JSON.stringify(opts.jsonLd).replace(/</g, '\\u003c')}</script>`
      : '',
  ].filter(Boolean).join('\n    ');

  html = html.replace('</head>', `    ${head}\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${opts.body}</div>`);
  const noscript = `<noscript><p>${esc(SHOP.brand)} is a toy shop in ${esc(SHOP.city)}, ${esc(SHOP.country)}. ${esc(SHOP.noWalkIn)} Call ${esc(SHOP.phone)}. WhatsApp ${esc(SHOP.whatsapp)}. Email ${esc(SHOP.email)}. ${esc(SHOP.returns)} Delivery is free over ${esc(SHOP.freeOver)}. Courier: ${esc(SHOP.courier)}.</p><ul>${PRODUCTS.map((product) => `<li><a href="/products/${esc(product.slug)}">${esc(product.title)}</a></li>`).join('')}</ul></noscript>`;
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
const aboutFacts = `<section><h2>About A &amp; S Toys</h2><p>${esc(SHOP.brand)} is a ${esc(SHOP.city)} toy shop. ${esc(SHOP.noWalkIn)} Prices from ${esc(SHOP.priceFrom)}.</p><p>Delivery is ${esc(SHOP.deliveryFee)}, free over ${esc(SHOP.freeOver)}, in ${esc(SHOP.deliveryTime)}, via ${esc(SHOP.courier)}. ${esc(SHOP.payment)}</p><p>${esc(SHOP.returns)} Call ${esc(SHOP.phone)}. WhatsApp ${esc(SHOP.whatsapp)}. ${esc(SHOP.email)}.</p><p><a href="/return-policy">Return policy</a></p></section>`;
const aboutFaqs = HOME_FAQS.map((faq) => `<details><summary>${esc(faq.question)}</summary><p>${esc(faq.answer)}</p></details>`).join('');
const aboutOrder = `<h2>How to order from A &amp; S Toys</h2><ol>${ORDER_STEPS.map((step) => `<li>${esc(step)}</li>`).join('')}</ol>`;
const toyGuides = `<h2>Toy guides</h2><ul>${LANDINGS.filter((page) => page.path !== '/toys-for-kids-pakistan').map((page) => `<li><a href="${esc(page.path)}">${esc(page.navLabel)}</a></li>`).join('')}</ul>`;
const homeGuideLinks = LANDINGS.filter((page) => page.path !== '/kids-mic-speaker-price-pakistan' && page.path !== '/toys-for-kids-pakistan');
const homeCategoryLinks = `<h2>Shop by category</h2><p><a href="/shop">Shop all toys</a></p><ul>${CATEGORIES.map((category) => `<li><a href="/category/${esc(category.slug)}">${esc(category.name)}</a></li>`).join('')}</ul>`;

const aboutFeatured = ABOUT_FEATURED_SLUGS.map((slug) => {
  const product = PRODUCTS.find((item) => item.slug === slug);
  if (!product) throw new Error(`Missing about-page product: ${slug}`);
  return product;
});

const trustFacts = `${address ? `\n  <li>Address: ${esc(address)}</li>` : ''}
  <li>7-day exchange: ${esc(exchangePolicy)}</li>
  <li>Delivery charges: ${esc(deliveryCharges)}</li>
  <li>Courier: ${esc(courier)}</li>`;
const trust = `<ul>
  <li>Call: <a href="tel:${esc(phoneTel)}">${esc(phone)}</a></li>
  <li>WhatsApp: <a href="${esc(whatsappUrl)}">${esc(whatsappPhone)}</a></li>${trustFacts}
</ul>`;
const homeTrust = `<ul>
  <li>Call: <a href="tel:${esc(phoneTel)}">${esc(phone)}</a></li>${trustFacts}
</ul>`;

writePage('/', render({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  urlPath: '/',
  body: `<main><h1>${esc(HOME_TITLE)}</h1><ul><li>Cash on delivery across Pakistan</li><li><a href="${esc(whatsappUrl)}">WhatsApp ${esc(whatsappPhone)}</a></li><li>Karachi based</li></ul><p>${esc(HOME_DESCRIPTION)}</p><p><a href="/shop">Shop all toys</a></p><p><a href="/about">About &amp; FAQ</a></p><p><a href="/kids-mic-speaker-price-pakistan">Kids mic and speaker price in Pakistan</a></p><p><a href="/toys-for-kids-pakistan">See the full range we sell in Pakistan</a></p>${homeCategoryLinks}<p>Price guides and picks for parents in Pakistan</p><h2>Toy guides</h2><ul><li><a href="/shop">Shop all toys</a></li>${homeGuideLinks.map((page) => `<li><a href="${esc(page.path)}">${esc(page.navLabel)}</a></li>`).join('')}</ul>${homeTrust}</main>`,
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
  jsonLd: aboutPageJsonLd(siteUrl),
  body: `<main><nav><a href="/">Home</a> / <a href="/about">About</a></nav><h1>About A &amp; S Toys Shop, Karachi</h1><p>A &amp; S Toys is a toy shop in Karachi that sells its own A &amp; S toys online and delivers them across Pakistan. Shop prices are from Rs 300.</p><h2>Who we are</h2><p>A &amp; S Toys is a toy shop in Karachi. It sells its own A &amp; S toys online at usmanitoys.com.</p>${officialProfiles().length ? `<h2>Official profiles</h2><ul>${officialProfiles().map((profile) => `<li><a href="${esc(profile.url)}">${esc(profile.label)}</a></li>`).join('')}</ul>` : ''}<p><a href="/shop">Shop toys from Rs 300</a></p><p><a href="/shop">Shop all toys</a></p><ul>${aboutFeatured.map((product) => `<li><a href="/products/${esc(product.slug)}">${esc(product.title)}</a></li>`).join('')}</ul>${aboutFacts}<h2>Questions</h2>${aboutFaqs}${aboutOrder}${toyGuides}${catalogIndex}${trust}</main>`,
}));

writePage('/contact', render({
  title: CONTACT_TITLE,
  description: CONTACT_DESCRIPTION,
  urlPath: '/contact',
  jsonLd: contactJsonLd(siteUrl),
  body: `<main><nav><a href="/">Home</a> / <a href="/contact">Contact</a></nav><h1>${esc(CONTACT_H1)}</h1><p>We have been sourcing toys for wholesalers for more than 10 years. Tell us what you need and we will get back to you.</p><p>A &amp; S Toys serves Karachi and delivers across Pakistan. Website orders are cash on delivery, and you can order on WhatsApp. Orders are delivered across Pakistan.</p><p>Email <a href="mailto:${esc(config.email)}">${esc(config.email)}</a>. Call <a href="tel:${esc(phoneTel)}">${esc(phone)}</a>. WhatsApp <a href="${esc(whatsappUrl)}">${esc(whatsappPhone)}</a>.</p><p><a href="/shop">Shop all toys</a></p></main>`,
}));

writePage('/return-policy', render({
  title: RETURN_POLICY_TITLE,
  description: RETURN_POLICY_DESCRIPTION,
  urlPath: '/return-policy',
  jsonLd: returnPolicyJsonLd(siteUrl),
  body: `<main><nav><a href="/">Home</a> / <a href="/return-policy">${esc(RETURN_POLICY_H1)}</a></nav><h1>${esc(RETURN_POLICY_H1)}</h1><p>A &amp; S Toys offers a ${esc(config.exchangePolicy)}.</p><p>${esc(SHOP.noWalkIn)}</p><p><a href="/about">About</a></p><p><a href="/contact">Contact</a></p></main>`,
}));

for (const category of CATEGORIES) {
  const items = PRODUCTS.filter((product) => product.category === category.slug);
  const guides = categoryGuideLinks(category.slug);
  const primary = categoryPrimaryGuide(category.slug);
  const faqs = categoryFaqs(category.slug);
  const priceRows = items.map((product) => (
    `<tr><td>${esc(product.title)}</td><td>${esc(rupees(product.price))}</td><td><a href="/products/${esc(product.slug)}">View</a></td></tr>`
  )).join('');
  writePage(`/category/${category.slug}`, render({
    title: categoryTitle(category.slug),
    description: categoryDescription(category.slug),
    urlPath: `/category/${category.slug}`,
    jsonLd: categoryPageJsonLd(siteUrl, category, items),
    body: `<main><nav><a href="/">Home</a> / <a href="/category/${esc(category.slug)}">${esc(category.name)}</a></nav><h1>${esc(categoryHeading(category.slug))}</h1><p>${esc(categoryIntro(category.slug))}</p>${primary ? `<p><a href="${esc(primary.href)}">${esc(primary.label)}</a></p>` : ''}<p><a href="/toys-for-kids-pakistan">See this shelf beside the rest of the shop</a></p>${guides.length ? `<p>Guides: ${guides.map((guide) => `<a href="${esc(guide.href)}">${esc(guide.label)}</a>`).join(', ')}</p>` : ''}<table><caption>A &amp; S Toys prices from the catalog</caption><thead><tr><th>Product</th><th>Price</th><th>Page</th></tr></thead><tbody>${priceRows}</tbody></table>${productList(items)}<h2>Questions</h2>${faqs.map((faq) => `<section><h3>${esc(faq.question)}</h3><p>${esc(faq.answer)}</p></section>`).join('')}</main>`,
  }));
}

function priceTableHtml(slugs: string[]): string {
  return `<table><caption>A &amp; S Toys prices from the catalog</caption><thead><tr><th>Product</th><th>Price</th><th>Page</th></tr></thead><tbody>${slugs.map((slug) => {
    const product = findProduct(slug);
    return `<tr><td>${esc(product.title)}</td><td>${esc(rupees(product.price))}</td><td><a href="/products/${esc(product.slug)}">View</a></td></tr>`;
  }).join('')}</tbody></table>`;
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
    const prices = section.priceTable ? priceTableHtml(section.priceTable) : '';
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
  const leadPrices = page.leadPriceTable ? priceTableHtml(page.leadPriceTable) : '';
  return `<main><nav>${crumbs.map((crumb) => `<a href="${esc(crumb.path)}">${esc(crumb.name)}</a>`).join(' / ')}</nav><h1>${esc(page.h1)}</h1>${leadPrices}${page.intro ? `<p>${esc(page.intro)}</p>` : ''}${page.updated ? `<p>${esc(pricesCheckedLabel(page.updated))}</p>` : ''}${page.paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('')}${sections}<h2>Questions</h2>${page.faqs.map((faq) => `<section><h3>${esc(faq.question)}</h3><p>${esc(faq.answer)}</p></section>`).join('')}${related.length ? `<h2>Related guides</h2><ul>${related.map((item) => `<li><a href="${esc(item.path)}">${esc(item.navLabel)}</a></li>`).join('')}</ul>` : ''}<h2>Toys on this page</h2><ul>${linked.map((product) => `<li><a href="/products/${esc(product.slug)}">${esc(product.title)}</a></li>`).join('')}</ul></main>`;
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

for (const product of PRODUCTS) {
  writePage(`/products/${product.slug}`, render({
    title: productTitle(product),
    description: productDescription(product),
    urlPath: `/products/${product.slug}`,
    image: product.image,
    jsonLd: productJsonLd(product, siteUrl),
    body: `<article><h1>${esc(product.title)}</h1><p>Rs. ${product.price.toLocaleString('en-PK')} PKR</p><img src="${esc(product.image)}" alt="${esc(productPhotoAlt(product, 0))}" />${product.galleryImages.map((src, index) => `<img src="${esc(src)}" alt="${esc(productPhotoAlt(product, index + 1))}" />`).join('')}${product.lead ? `<p>${esc(product.lead)}</p>` : ''}<p>${esc(product.shortDescription)}</p><p>${esc(product.fullDescription)}</p>${product.faqs?.length ? `<h2>Questions</h2>${product.faqs.map((faq) => `<details><summary>${esc(faq.question)}</summary><p>${esc(faq.answer)}</p></details>`).join('')}` : ''}<p><a href="/category/${esc(product.category)}">${esc(product.categoryName)}</a></p>${guidesForProduct(product.slug).length ? `<p>Guides: ${guidesForProduct(product.slug).map((guide) => `<a href="${esc(guide.href)}">${esc(guide.label)}</a>`).join(', ')}</p>` : ''}<h2>Related toys</h2>${namedLinks(relatedProducts(product).map((item) => ({ href: `/products/${item.slug}`, name: item.title })))}</article>`,
  }));
}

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
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pageUrls.map((urlPath) => {
  const landing = LANDINGS.find((page) => page.path === urlPath);
  const lastmod = landing?.updated ? `<lastmod>${landing.updated}</lastmod>` : '';
  return `  <url><loc>${absolutePageUrl(siteUrl, urlPath)}</loc>${lastmod}</url>`;
}).join('\n')}
${productUrls.join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);

const bots = ['GPTBot', 'OAI-SearchBot', 'Google-Extended', 'ClaudeBot', 'PerplexityBot', 'Applebot-Extended', 'CCBot', 'cohere-ai', 'Amazonbot', 'FacebookBot', 'Bytespider'];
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
assertNoTodoPlaceholders(dist);
assertWavePricePages(dist);
console.log(`Prerendered ${urls.length} routes, 404.html, sitemap.xml, robots.txt, llms.txt, .htaccess`);
