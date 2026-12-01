import React from 'react';
import { Store, ShieldCheck, Heart, MessageCircle, ArrowRight } from 'lucide-react';
import { WhatsAppLink } from './WhatsAppLink';
import { TrustFacts } from './TrustFacts';
import { WHATSAPP_HELP_MESSAGE } from '../lib/whatsapp';
import { config, officialProfiles } from '../config';
import { ABOUT_FEATURED_SLUGS, PRODUCTS } from '../data/products';
import { productPath } from '../lib/router';
import { CatalogIndex } from './CatalogIndex';
import { GuideLinks } from './LandingPage';
import { HomeGuide } from './HomeGuide';

interface AboutViewProps {
  onShopClick: () => void;
  onOpenProduct: (slug: string) => void;
  onOpen: (path: string) => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onShopClick, onOpenProduct, onOpen }) => {
  const featured = ABOUT_FEATURED_SLUGS.map((slug) => {
    const product = PRODUCTS.find((item) => item.slug === slug);
    if (!product) throw new Error(`Missing about-page product: ${slug}`);
    return product;
  });
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12" id="about-section">
      <div className="bg-[#F6F3EC] rounded-[6px] border border-[#DCD7CC] p-6 sm:p-12  space-y-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 bg-[#EDE8DD] text-[#182232] px-3 py-1 rounded-[6px] text-xs font-headline font-bold mb-3">
            <Store aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Karachi-based online store</span>
          </div>
          <h1 className="font-headline text-3xl sm:text-4xl font-extrabold text-[#182232] tracking-tight">
            About A &amp; S Toys Shop, Karachi
          </h1>
          <p className="font-body text-base text-[#5A6270] mt-3 leading-relaxed">
            A &amp; S Toys is a toy shop in Karachi that sells its own A &amp; S toys online and delivers them across Pakistan. There is no walk-in counter. Shop prices are from Rs 300.
          </p>
          <div className="mt-6 text-left text-sm leading-relaxed text-[#211F1C]">
            <h2 className="font-headline text-lg font-bold text-[#182232]">Who we are</h2>
            <p className="mt-2">
              A &amp; S Toys is a toy shop in Karachi. It sells its own A &amp; S toys online at usmanitoys.com.
            </p>
            {officialProfiles().length > 0 ? (
              <>
                <h2 className="font-headline text-lg font-bold text-[#182232] mt-4">Official profiles</h2>
                <ul className="mt-2 space-y-1">
                  {officialProfiles().map((profile) => (
                    <li key={profile.url}>
                      <a href={profile.url} className="text-[#0F3D9C] hover:text-[#E84A27]" rel="noopener noreferrer">
                        {profile.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
          <p className="mt-5">
            <a
              href="/shop"
              onClick={(event) => {
                event.preventDefault();
                onShopClick();
              }}
              className="font-headline font-bold text-[#0F3D9C] hover:text-[#E84A27]"
            >
              Shop toys from Rs 300
            </a>
          </p>
          <p className="mt-5">
            <a
              href="/shop"
              onClick={(event) => {
                event.preventDefault();
                onShopClick();
              }}
              className="btn-push-red inline-flex text-white font-headline text-sm font-bold px-5 py-2.5 rounded-[6px] items-center gap-1.5"
            >
              Shop all toys
              <ArrowRight aria-hidden="true" className="w-4 h-4" />
            </a>
          </p>
          <ul className="mt-4 space-y-2 text-sm font-headline font-bold">
            {featured.map((product) => (
              <li key={product.slug}>
                <a
                  href={productPath(product.slug)}
                  onClick={(event) => {
                    event.preventDefault();
                    onOpenProduct(product.slug);
                  }}
                  className="text-[#0F3D9C] hover:text-[#E84A27]"
                >
                  {product.title}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Story Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <div className="hover-lift bg-[#F6F3EC] p-5 rounded-[6px] border border-[#DCD7CC] space-y-2.5">
            <div className="w-10 h-10 rounded-lg bg-[#182232] text-white flex items-center justify-center font-bold">
              <ShieldCheck aria-hidden="true" className="w-5 h-5" />
            </div>
            <h3 className="font-headline text-base font-bold text-[#182232]">
              Nationwide delivery
            </h3>
            <p className="font-body text-xs sm:text-sm text-[#5A6270] leading-relaxed">
              We pack orders in Karachi and send them across Pakistan with {config.courier}.
            </p>
          </div>

          <div className="hover-lift bg-[#F6F3EC] p-5 rounded-[6px] border border-[#DCD7CC] space-y-2.5">
            <div className="w-10 h-10 rounded-lg bg-[#E84A27] text-white flex items-center justify-center font-bold">
              <Heart aria-hidden="true" className="w-5 h-5" />
            </div>
            <h3 className="font-headline text-base font-bold text-[#182232]">
              Child-Safe Materials
            </h3>
            <p className="font-body text-xs sm:text-sm text-[#5A6270] leading-relaxed">
              The shop lists the packaged toys in the catalog. Check each box for the age grade.
            </p>
          </div>

          <div className="hover-lift bg-[#F6F3EC] p-5 rounded-[6px] border border-[#DCD7CC] space-y-2.5">
            <div className="w-10 h-10 rounded-lg bg-[#182232] text-white flex items-center justify-center font-bold">
              <Store aria-hidden="true" className="w-5 h-5" />
            </div>
            <h3 className="font-headline text-base font-bold text-[#182232]">
              WhatsApp help
            </h3>
            <p className="font-body text-xs sm:text-sm text-[#5A6270] leading-relaxed">
              Message us about sizing. We can send a short video clip of the toy before you order.
            </p>
          </div>
        </div>

        <div className="bg-[#F6F3EC] rounded-[6px] border border-[#DCD7CC] p-6 space-y-3">
          <h2 className="font-headline text-lg font-bold text-[#182232]">Order details</h2>
          <TrustFacts className="space-y-2 text-sm text-[#182232]" />
          <p className="text-sm">
            <a
              href="/return-policy"
              onClick={(event) => {
                event.preventDefault();
                onOpen('/return-policy');
              }}
              className="font-headline font-bold text-[#0F3D9C] hover:text-[#E84A27]"
            >
              Return and replacement policy
            </a>
          </p>
        </div>

        <div className="bg-[#EDE8DD] rounded-[6px] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <h3 className="font-headline text-lg font-bold text-[#182232]">
              Questions about a toy?
            </h3>
            <p className="font-body text-xs sm:text-sm text-[#5A6270]">
              Message us on WhatsApp. We deliver nationwide from Karachi.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <WhatsAppLink
              message={WHATSAPP_HELP_MESSAGE}
              className="bg-[#25D366] hover:bg-[#1EBE5D] text-white font-headline text-xs font-bold px-4 py-2.5 rounded-[6px] flex items-center gap-1.5 transition-colors"
            >
              <MessageCircle aria-hidden="true" className="w-4 h-4 fill-white" />
              <span>WhatsApp us</span>
            </WhatsAppLink>
            <a
              href="/shop"
              onClick={(event) => {
                event.preventDefault();
                onShopClick();
              }}
              className="btn-push-red text-white font-headline text-xs font-bold px-5 py-2.5 rounded-[6px] flex items-center gap-1.5"
            >
              <span>Shop all toys</span>
              <ArrowRight aria-hidden="true" className="w-4 h-4" />
            </a>
          </div>
        </div>

      </div>

      <div className="mt-10 space-y-8">
        <HomeGuide />
        <GuideLinks onOpen={onOpen} />
        <CatalogIndex onOpen={onOpen} />
      </div>
    </div>
  );
};
