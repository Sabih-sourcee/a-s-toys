import { config } from '../config';
import type { LandingPage, LandingSection } from './landings';
import { deliveryFee, findProduct, freeDeliveryOver, rupees } from '../lib/money';

const UPDATED = '2026-12-09';

const water = findProduct('water-bullet-gun');
const gatling = findProduct('gatling-bubble-gun');
const battery = findProduct('battery-bubble-gun');
const jeep = findProduct('friction-off-road-vehicle');
const car = findProduct('light-music-car-set');
const trucks = findProduct('friction-construction-trucks');
const fan = findProduct('mini-handheld-fan');
const phone = findProduct('toy-flip-phone');
const web = findProduct('web-shooter-glove-set');
const cactus = findProduct('dancing-cactus-toy');
const karaoke = findProduct('karaoke-speaker-set');
const doll = findProduct('crawling-baby-doll');
const dino = findProduct('dinosaur-figure-set');
const duck = findProduct('duck-slide-track');
const heli = findProduct('rc-flying-helicopter-toy');
const kitchen = findProduct('kitchen-play-set');
const turtle = findProduct('hungry-turtle-game');
const mini = findProduct('mini-water-dispenser-toy');
const tap = findProduct('kitchen-water-dispenser');

function deliveryAnswer(): string {
  return `Delivery is ${deliveryFee()}, and it is free when the order reaches ${freeDeliveryOver()}. The courier is TCS or Leopards, in 2-5 days.`;
}

function deliverySection(): LandingSection {
  return {
    heading: 'Delivery and cash on delivery',
    paragraphs: [
      deliveryAnswer(),
      `If a toy is damaged in transit, the shop note is a ${config.exchangePolicy}. You can pay by cash on delivery, JazzCash, EasyPaisa, or bank transfer.`,
    ],
  };
}

function askPack(): string {
  return `Message WhatsApp ${config.whatsappPhone} and we will check the pack before you order.`;
}

const bandA = [phone.slug, mini.slug, tap.slug, fan.slug, jeep.slug, battery.slug];
const bandB = [dino.slug, heli.slug, car.slug, cactus.slug, karaoke.slug, doll.slug];
const bandC = [kitchen.slug, turtle.slug];

export const waterGunPage: LandingPage = {
  path: '/water-gun-price-pakistan',
  navLabel: 'water gun price in pakistan',
  title: `Water Gun Price in Pakistan from ${rupees(water.price)} | A & S Toys`,
  description: `Water gun price in Pakistan: the A & S Water Bullet Gun is ${rupees(water.price)}. Bubble guns from ${rupees(battery.price)}. Cash on delivery, ${deliveryFee()} delivery, free over ${freeDeliveryOver()}.`,
  h1: 'Water Gun Price in Pakistan',
  kind: 'guide',
  updated: UPDATED,
  paragraphs: [],
  productSlugs: [water.slug, gatling.slug, battery.slug],
  offerSlug: water.slug,
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'Bubble & Water', path: '/category/bubble-water' },
    { name: 'Water gun price', path: '/water-gun-price-pakistan' },
  ],
  related: ['/bubble-guns-pakistan', '/toys-under-500-pakistan', '/birthday-gifts-for-kids-pakistan'],
  intro: `The water gun price in Pakistan for the ${water.title} is ${rupees(water.price)}, with cash on delivery. The Gatling Bubble Gun is ${rupees(gatling.price)} if you want bubbles. The Battery Bubble Gun is ${rupees(battery.price)}. This page lists those three catalog prices. You pay the rider when the parcel arrives. There is no walk-in shop.`,
  sections: [
    {
      heading: 'Price',
      paragraphs: [
        `The ${water.title} is ${rupees(water.price)}.`,
        'The listing calls it a water bullet gun. It is not a bubble gun.',
      ],
      priceTable: [water.slug, gatling.slug, battery.slug],
    },
    {
      heading: 'Water bullet gun or bubble gun',
      paragraphs: [
        `The ${gatling.title} is ${rupees(gatling.price)}.`,
        `The ${battery.title} is ${rupees(battery.price)}.`,
        'Pick a bubble gun if you want bubbles. Pick the water bullet gun if that is the name on the box you want.',
      ],
      links: [
        { href: `/products/${gatling.slug}`, label: gatling.title },
        { href: `/products/${battery.slug}`, label: battery.title },
        { href: '/bubble-guns-pakistan', label: 'bubble gun price in pakistan' },
      ],
    },
    deliverySection(),
  ],
  faqs: [
    {
      question: 'What is the water gun price in Pakistan at A & S Toys?',
      answer: `The ${water.title} is ${rupees(water.price)}. You can pay cash on delivery.`,
    },
    {
      question: 'Is the water bullet gun a bubble gun?',
      answer: `No. The listing calls it a water bullet gun. If you want bubbles, see the Gatling Bubble Gun (${rupees(gatling.price)}) or the Battery Bubble Gun (${rupees(battery.price)}).`,
    },
    {
      question: 'How much water does it hold?',
      answer: `The listing does not state a water capacity or a pellet count. ${askPack()}`,
    },
    {
      question: 'How much is delivery?',
      answer: deliveryAnswer(),
    },
  ],
};

export const toyCarsPage: LandingPage = {
  path: '/toy-cars-price-pakistan',
  navLabel: 'toy car price in pakistan',
  title: `Toy Car Price in Pakistan from ${rupees(jeep.price)} | A & S Toys`,
  description: `Toy car and truck prices in Pakistan: friction jeep ${rupees(jeep.price)}, light and music car set ${rupees(car.price)}, construction trucks ${rupees(trucks.price)}. Cash on delivery.`,
  h1: 'Toy Cars and Trucks Price in Pakistan',
  kind: 'guide',
  updated: UPDATED,
  paragraphs: [],
  productSlugs: [jeep.slug, car.slug, trucks.slug],
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'Vehicles', path: '/category/vehicles' },
    { name: 'Toy car price', path: '/toy-cars-price-pakistan' },
  ],
  related: ['/toys-under-500-pakistan', '/rc-helicopter-price-pakistan', '/birthday-gifts-for-kids-pakistan'],
  intro: `The toy car price in Pakistan is ${rupees(jeep.price)} for the ${jeep.title}, with cash on delivery. The ${car.title} is ${rupees(car.price)}. The ${trucks.title} is ${rupees(trucks.price)}. Single friction cars from other shops can cost less than ${rupees(jeep.price)}.`,
  sections: [
    {
      heading: 'Price',
      paragraphs: [
        `The ${jeep.title} is ${rupees(jeep.price)}.`,
        `The ${car.title} is ${rupees(car.price)}.`,
        `The ${trucks.title} is ${rupees(trucks.price)}.`,
        `Single friction cars from other shops can cost less than ${rupees(jeep.price)}. This table is only the A & S Toys catalog.`,
      ],
      priceTable: [jeep.slug, car.slug, trucks.slug],
    },
    {
      heading: 'What the listings say',
      paragraphs: [
        'The Off-Road Jeep and the Construction Trucks are sold as friction toys for push play. The listing for the Jeep does not list a motor or a remote.',
        'The car set pack shows lights and music. The listing does not state how many cars are in the box.',
        'The truck set is construction toy trucks in a window box. The listing does not state how many trucks are in the box.',
        `${askPack()}`,
      ],
    },
    deliverySection(),
  ],
  faqs: [
    {
      question: 'What is the toy car price in Pakistan at A & S Toys?',
      answer: `Toy vehicles start at ${rupees(jeep.price)} for the Friction Off-Road Jeep Toy. The Light & Music Car Toy Set is ${rupees(car.price)} and the Friction Construction Trucks Toy Set is ${rupees(trucks.price)}.`,
    },
    {
      question: 'Which of these are friction toys?',
      answer: 'The Off-Road Jeep and the Construction Trucks are sold as friction toys for push play. The listing for the Jeep does not list a motor or remote.',
    },
    {
      question: 'How many cars or trucks are in each box?',
      answer: `The listing does not state the count for the car set or the truck set. Message WhatsApp ${config.whatsappPhone} before you order if you need the number.`,
    },
    {
      question: 'How much is delivery?',
      answer: deliveryAnswer(),
    },
  ],
};

export const fanPage: LandingPage = {
  path: '/mini-handheld-fan-price-pakistan',
  navLabel: 'mini fan price in pakistan',
  title: `Mini Handheld Fan Price in Pakistan - ${rupees(fan.price)} | A & S Toys`,
  description: `The ${fan.title} is ${rupees(fan.price)}. Small fan you hold in your hand. Cash on delivery, delivery across Pakistan, free over ${freeDeliveryOver()}.`,
  h1: 'Mini Handheld Fan Price in Pakistan',
  kind: 'guide',
  updated: UPDATED,
  paragraphs: [],
  productSlugs: [fan.slug, phone.slug, web.slug, cactus.slug],
  offerSlug: fan.slug,
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'Gadgets & Music', path: '/category/gadgets-music' },
    { name: 'Mini handheld fan price', path: '/mini-handheld-fan-price-pakistan' },
  ],
  related: ['/toy-mobile-phone-price-pakistan', '/web-shooter-toy-price-pakistan', '/dancing-cactus-toy-price-pakistan'],
  intro: `The mini handheld fan price in Pakistan is ${rupees(fan.price)} for the ${fan.title}, with cash on delivery. It is a small fan you hold in your hand, packed in a blister. A & S Toys delivers it across Pakistan. The listing does not say how the fan is powered.`,
  sections: [
    {
      heading: 'Price',
      paragraphs: [
        `The ${fan.title} is ${rupees(fan.price)}. You can pay cash on delivery.`,
      ],
      priceTable: [fan.slug],
      productSlugs: [fan.slug],
    },
    {
      heading: 'More from this category',
      paragraphs: [
        'These three are other toys in Gadgets and Music.',
        `The ${phone.title} is ${rupees(phone.price)}.`,
        `The ${web.title} is ${rupees(web.price)}.`,
        `The ${cactus.title} is ${rupees(cactus.price)}.`,
      ],
      productSlugs: [phone.slug, web.slug, cactus.slug],
      links: [
        { href: `/products/${phone.slug}`, label: phone.title },
        { href: `/products/${web.slug}`, label: web.title },
        { href: `/products/${cactus.slug}`, label: cactus.title },
        { href: '/category/gadgets-music', label: 'Gadgets and Music' },
      ],
    },
    deliverySection(),
  ],
  faqs: [
    {
      question: 'What is the mini handheld fan price in Pakistan?',
      answer: `The ${fan.title} is ${rupees(fan.price)}, with cash on delivery.`,
    },
    {
      question: 'Does it run on batteries or a charger?',
      answer: `The listing does not say how it is powered or how strong the airflow is. ${askPack()}`,
    },
    {
      question: 'How is it packed?',
      answer: 'In a blister pack. The product page has photos of the front, back and side.',
    },
    {
      question: 'How much is delivery?',
      answer: deliveryAnswer(),
    },
  ],
};

export const cactusPage: LandingPage = {
  path: '/dancing-cactus-toy-price-pakistan',
  navLabel: 'dancing cactus toy price in pakistan',
  title: `Dancing Cactus Toy Price in Pakistan ${rupees(cactus.price)} | A & S Toys`,
  description: `The ${cactus.title} is ${rupees(cactus.price)}. Cactus toy with a small remote in the box. Cash on delivery across Pakistan.`,
  h1: 'Dancing Cactus Toy Price in Pakistan',
  kind: 'guide',
  updated: UPDATED,
  paragraphs: [],
  productSlugs: [cactus.slug, karaoke.slug, phone.slug, fan.slug],
  offerSlug: cactus.slug,
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'Gadgets & Music', path: '/category/gadgets-music' },
    { name: 'Dancing cactus price', path: '/dancing-cactus-toy-price-pakistan' },
  ],
  related: ['/kids-karaoke-mic-speaker-price-pakistan', '/mini-handheld-fan-price-pakistan', '/toy-mobile-phone-price-pakistan'],
  intro: `The dancing cactus toy price in Pakistan is ${rupees(cactus.price)} for the ${cactus.title}, with cash on delivery. The box shows a cactus toy with a small remote. Other shops list a similar toy from about Rs 650 to Rs 1,299. The catalog price on this page stays ${rupees(cactus.price)}.`,
  sections: [
    {
      heading: 'Price',
      paragraphs: [
        `The ${cactus.title} is ${rupees(cactus.price)}. You can pay cash on delivery.`,
        'The box shows a small remote with the cactus.',
      ],
      priceTable: [cactus.slug],
      productSlugs: [cactus.slug],
    },
    {
      heading: 'More from this category',
      paragraphs: [
        'These three are other toys in Gadgets and Music.',
        `The ${karaoke.title} is ${rupees(karaoke.price)}.`,
        `The ${phone.title} is ${rupees(phone.price)}.`,
        `The ${fan.title} is ${rupees(fan.price)}.`,
      ],
      productSlugs: [karaoke.slug, phone.slug, fan.slug],
      links: [
        { href: `/products/${karaoke.slug}`, label: karaoke.title },
        { href: `/products/${phone.slug}`, label: phone.title },
        { href: `/products/${fan.slug}`, label: fan.title },
        { href: '/category/gadgets-music', label: 'Gadgets and Music' },
      ],
    },
    deliverySection(),
  ],
  faqs: [
    {
      question: 'What is the dancing cactus toy price in Pakistan?',
      answer: `The ${cactus.title} is ${rupees(cactus.price)}, with cash on delivery.`,
    },
    {
      question: 'Does it come with a remote?',
      answer: `The box shows a small remote with the cactus. The product is listed as ${cactus.title}.`,
    },
    {
      question: 'What songs does it play and what batteries does it need?',
      answer: `The listing does not state songs, volume or battery size. ${askPack()}`,
    },
    {
      question: 'How much is delivery?',
      answer: deliveryAnswer(),
    },
  ],
};

export const phonePage: LandingPage = {
  path: '/toy-mobile-phone-price-pakistan',
  navLabel: 'toy mobile price in pakistan',
  title: `Toy Mobile Phone Price in Pakistan - ${rupees(phone.price)} | A & S Toys`,
  description: `The ${phone.title} is ${rupees(phone.price)}. A pretend flip phone that folds open. Cash on delivery, delivery across Pakistan.`,
  h1: 'Toy Mobile Phone Price in Pakistan',
  kind: 'guide',
  updated: UPDATED,
  paragraphs: [],
  productSlugs: [phone.slug, fan.slug, web.slug, cactus.slug, karaoke.slug],
  offerSlug: phone.slug,
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'Gadgets & Music', path: '/category/gadgets-music' },
    { name: 'Toy mobile price', path: '/toy-mobile-phone-price-pakistan' },
  ],
  related: ['/mini-handheld-fan-price-pakistan', '/web-shooter-toy-price-pakistan', '/toys-under-500-pakistan'],
  intro: `The toy mobile phone price in Pakistan is ${rupees(phone.price)} for the ${phone.title}, with cash on delivery. It is a pretend flip phone that folds open. It does not make real calls. A & S Toys delivers the phone across Pakistan. The listing does not name any sounds or a battery size.`,
  sections: [
    {
      heading: 'Price',
      paragraphs: [
        `The ${phone.title} is ${rupees(phone.price)}. You can pay cash on delivery.`,
        'It is a pretend flip-style phone. It does not make real calls.',
      ],
      priceTable: [phone.slug],
      productSlugs: [phone.slug],
    },
    {
      heading: 'More from this category',
      paragraphs: [
        'These are the other toys in Gadgets and Music.',
        `The ${fan.title} is ${rupees(fan.price)}.`,
        `The ${web.title} is ${rupees(web.price)}.`,
        `The ${cactus.title} is ${rupees(cactus.price)}.`,
        `The ${karaoke.title} is ${rupees(karaoke.price)}.`,
      ],
      productSlugs: [fan.slug, web.slug, cactus.slug, karaoke.slug],
      links: [
        { href: `/products/${fan.slug}`, label: fan.title },
        { href: `/products/${web.slug}`, label: web.title },
        { href: `/products/${cactus.slug}`, label: cactus.title },
        { href: `/products/${karaoke.slug}`, label: karaoke.title },
        { href: '/category/gadgets-music', label: 'Gadgets and Music' },
      ],
    },
    deliverySection(),
  ],
  faqs: [
    {
      question: 'What is the toy mobile phone price in Pakistan?',
      answer: `The ${phone.title} is ${rupees(phone.price)}, with cash on delivery.`,
    },
    {
      question: 'Does it make real calls?',
      answer: 'No. It is a pretend flip-style phone.',
    },
    {
      question: 'What sounds does it make?',
      answer: `The listing does not name any sounds or a battery size. ${askPack()}`,
    },
    {
      question: 'How much is delivery?',
      answer: deliveryAnswer(),
    },
  ],
};

export const dollPage: LandingPage = {
  path: '/baby-doll-toy-price-pakistan',
  navLabel: 'baby doll price in pakistan',
  title: `Baby Doll Toy Price in Pakistan - ${rupees(doll.price)} | A & S Toys`,
  description: `The ${doll.title} is ${rupees(doll.price)}. Baby doll in a crawling pose, with a bottle and toy phone pictured. Cash on delivery in Pakistan.`,
  h1: 'Baby Doll Toy Price in Pakistan',
  kind: 'guide',
  updated: UPDATED,
  paragraphs: [],
  productSlugs: [doll.slug, dino.slug, duck.slug, phone.slug],
  offerSlug: doll.slug,
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'Dolls & Figures', path: '/category/dolls-figures' },
    { name: 'Baby doll price', path: '/baby-doll-toy-price-pakistan' },
  ],
  related: ['/dinosaur-toys-pakistan', '/toy-mobile-phone-price-pakistan', '/birthday-gifts-for-kids-pakistan'],
  intro: `The baby doll toy price in Pakistan is ${rupees(doll.price)} for the ${doll.title}, with cash on delivery. The open pack shows the baby doll, a bottle, and a small toy phone, in a pink window box. The doll is shown in a crawling pose.`,
  sections: [
    {
      heading: 'Price',
      paragraphs: [
        `The ${doll.title} is ${rupees(doll.price)}. You can pay cash on delivery.`,
      ],
      priceTable: [doll.slug],
      productSlugs: [doll.slug],
    },
    {
      heading: 'Dolls & Figures',
      paragraphs: [
        'The Dolls and Figures shelf has two other toys.',
        `The ${dino.title} is ${rupees(dino.price)}.`,
        `The ${duck.title} is ${rupees(duck.price)}.`,
        `The pack pictures a small toy phone. That phone is not a separate catalog toy. The ${phone.title} is a separate pretend phone at ${rupees(phone.price)}.`,
      ],
      productSlugs: [dino.slug, duck.slug, phone.slug],
      links: [
        { href: `/products/${dino.slug}`, label: dino.title },
        { href: `/products/${duck.slug}`, label: duck.title },
        { href: `/products/${phone.slug}`, label: phone.title },
        { href: '/category/dolls-figures', label: 'Dolls and Figures' },
      ],
    },
    deliverySection(),
  ],
  faqs: [
    {
      question: 'What is the baby doll toy price in Pakistan?',
      answer: `The ${doll.title} is ${rupees(doll.price)}, with cash on delivery.`,
    },
    {
      question: 'What comes in the pack?',
      answer: 'The open pack shows the baby doll, a bottle and a small toy phone, in a pink window box.',
    },
    {
      question: 'Does the doll crawl by itself or make sounds?',
      answer: `The listing does not say that the doll crawls on its own or makes a sound. It is shown in a crawling pose. Message WhatsApp ${config.whatsappPhone} if you want the pack checked first.`,
    },
    {
      question: 'How much is delivery?',
      answer: deliveryAnswer(),
    },
  ],
};

export const birthdayPage: LandingPage = {
  path: '/birthday-gifts-for-kids-pakistan',
  navLabel: 'birthday gift for kids in pakistan',
  title: `Birthday Gift for Kids in Pakistan from ${rupees(phone.price)} | A & S Toys`,
  description: `Birthday gift toys for kids in Pakistan by budget: from ${rupees(phone.price)} to ${rupees(turtle.price)}. Cash on delivery, delivery to any city, free over ${freeDeliveryOver()}.`,
  h1: 'Birthday Gifts for Kids in Pakistan',
  kind: 'guide',
  updated: UPDATED,
  paragraphs: [],
  productSlugs: [...bandA, ...bandB, ...bandC],
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'Birthday gifts', path: '/birthday-gifts-for-kids-pakistan' },
  ],
  related: ['/return-gifts-for-kids-pakistan', '/toys-under-500-pakistan', '/toys-price-list-pakistan'],
  intro: `A birthday gift for kids in Pakistan starts at ${rupees(phone.price)} for the ${phone.title}. The ${turtle.title} is ${rupees(turtle.price)}. Delivery goes to any city in Pakistan. It costs ${deliveryFee()}, and it is free over ${freeDeliveryOver()}, with cash on delivery.`,
  sections: [
    {
      heading: 'Under Rs 600',
      paragraphs: [
        'These are boxed toys under Rs 600. The price beside each name is the catalog price.',
      ],
      priceTable: bandA,
    },
    {
      heading: 'Rs 600 to Rs 1,200',
      paragraphs: [
        'These toys sit in the middle of the catalog, from the dinosaur set through the baby doll.',
      ],
      priceTable: bandB,
    },
    {
      heading: 'Over Rs 1,200',
      paragraphs: [
        `The ${kitchen.title} is ${rupees(kitchen.price)}.`,
        `The ${turtle.title} is ${rupees(turtle.price)}.`,
      ],
      priceTable: bandC,
    },
    deliverySection(),
  ],
  faqs: [
    {
      question: 'What is a good birthday gift toy under Rs 1,000?',
      answer: `From the A & S Toys range: the Dinosaur Figure Set (${rupees(dino.price)}), the RC Flying Helicopter Toy (${rupees(heli.price)}), the Light & Music Car Toy Set (${rupees(car.price)}) or the Toy Flip Phone (${rupees(phone.price)}).`,
    },
    {
      question: 'Can you deliver a gift to another city?',
      answer: `Yes. A & S Toys delivers across Pakistan. Put the receiver's address at checkout. Delivery is ${deliveryFee()} and free when the order reaches ${freeDeliveryOver()}, in 2-5 days.`,
    },
    {
      question: 'Can I pay cash on delivery for a gift?',
      answer: 'Yes. Checkout also lists JazzCash, EasyPaisa and bank transfer.',
    },
    {
      question: 'What if the toy is damaged in transit?',
      answer: `The shop note is a ${config.exchangePolicy}. Send photos on WhatsApp ${config.whatsappPhone}.`,
    },
  ],
};

export const webShooterPage: LandingPage = {
  path: '/web-shooter-toy-price-pakistan',
  navLabel: 'web shooter toy price in pakistan',
  title: `Web Shooter Toy Price in Pakistan - ${rupees(web.price)} | A & S Toys`,
  description: `The ${web.title} is ${rupees(web.price)}. A glove and wrist launcher in one box. Cash on delivery across Pakistan.`,
  h1: 'Web Shooter Toy Price in Pakistan',
  kind: 'guide',
  updated: UPDATED,
  paragraphs: [],
  productSlugs: [web.slug, phone.slug, fan.slug, cactus.slug],
  offerSlug: web.slug,
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'Gadgets & Music', path: '/category/gadgets-music' },
    { name: 'Web shooter price', path: '/web-shooter-toy-price-pakistan' },
  ],
  related: ['/mini-handheld-fan-price-pakistan', '/toy-mobile-phone-price-pakistan', '/dancing-cactus-toy-price-pakistan'],
  intro: `The web shooter toy price in Pakistan is ${rupees(web.price)} for the ${web.title}, with cash on delivery. The box is a glove and a wrist launcher packed together. The box shows the glove on a hand. A & S Toys does not claim any licence for this set.`,
  sections: [
    {
      heading: 'Price',
      paragraphs: [
        `The ${web.title} is ${rupees(web.price)}. You can pay cash on delivery.`,
        'A glove and a wrist launcher are packed together. The box shows the glove on a hand.',
      ],
      priceTable: [web.slug],
      productSlugs: [web.slug],
    },
    {
      heading: 'More from this category',
      paragraphs: [
        'These three are other toys in Gadgets and Music.',
        `The ${phone.title} is ${rupees(phone.price)}.`,
        `The ${fan.title} is ${rupees(fan.price)}.`,
        `The ${cactus.title} is ${rupees(cactus.price)}.`,
      ],
      productSlugs: [phone.slug, fan.slug, cactus.slug],
      links: [
        { href: `/products/${phone.slug}`, label: phone.title },
        { href: `/products/${fan.slug}`, label: fan.title },
        { href: `/products/${cactus.slug}`, label: cactus.title },
        { href: '/category/gadgets-music', label: 'Gadgets and Music' },
      ],
    },
    deliverySection(),
  ],
  faqs: [
    {
      question: 'What is the web shooter toy price in Pakistan?',
      answer: `The ${web.title} is ${rupees(web.price)}, with cash on delivery.`,
    },
    {
      question: 'What is in the box?',
      answer: 'A glove and a wrist launcher packed together. The box shows the glove on a hand.',
    },
    {
      question: 'What does the launcher shoot and does it need batteries?',
      answer: `The listing does not say what it shoots or whether it needs batteries. ${askPack()}`,
    },
    {
      question: 'Is it sold as a licensed character product?',
      answer: `We do not claim any licence. It is sold as the ${web.title}.`,
    },
  ],
};

export const WAVE2_PAGES: LandingPage[] = [
  waterGunPage,
  toyCarsPage,
  fanPage,
  cactusPage,
  phonePage,
  dollPage,
  birthdayPage,
  webShooterPage,
];

/** Homepage, shop, and category anchors. Includes the two upgraded guides. */
export const POPULAR_PRICE_PATHS = [
  waterGunPage.path,
  toyCarsPage.path,
  fanPage.path,
  '/toys-under-500-pakistan',
  cactusPage.path,
  phonePage.path,
  dollPage.path,
  birthdayPage.path,
  webShooterPage.path,
  '/bubble-guns-pakistan',
];

export const NEW_PRICE_PATHS = WAVE2_PAGES.map((page) => page.path);

/** Footer keeps the older guides and adds four of the new price pages. */
export const FOOTER_PRICE_PATHS = [
  waterGunPage.path,
  toyCarsPage.path,
  birthdayPage.path,
  cactusPage.path,
];
