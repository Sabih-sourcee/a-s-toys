import React from 'react';
import { MessageCircle } from 'lucide-react';
import { config, deliveryFactLines } from '../config';
import { WhatsAppLink } from './WhatsAppLink';

const CLAIM_MESSAGE =
  `Assalam-o-Alaikum! I want to claim a 7-day replacement. The item is wrong, or it was damaged in transit. I will send photos on WhatsApp.`;

interface ReturnPolicyViewProps {
  onOpenContact: () => void;
}

export const ReturnPolicyView: React.FC<ReturnPolicyViewProps> = ({ onOpenContact }) => {
  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12" id="return-policy">
      <div className="bg-[#F6F3EC] rounded-[6px] border border-[#DCD7CC] p-6 sm:p-12 space-y-8">
        <header className="max-w-2xl">
          <h1 className="font-headline text-3xl sm:text-4xl font-extrabold text-[#182232] tracking-tight">
            Return and replacement policy
          </h1>
          <p className="font-body text-base text-[#211F1C] mt-3 leading-relaxed">
            A &amp; S Toys offers a 7-day replacement for a wrong item or transit damage. Claim with photos on WhatsApp {config.whatsappPhone}. No walk-in address is listed.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="font-headline text-lg font-bold text-[#182232]">What is covered</h2>
          <ul className="list-disc pl-5 space-y-2 font-body text-sm sm:text-base text-[#211F1C] leading-relaxed">
            <li>A wrong item, different from what was ordered.</li>
            <li>Transit damage.</li>
            <li>The claim window is 7 days.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-headline text-lg font-bold text-[#182232]">How to claim</h2>
          <p className="font-body text-sm sm:text-base text-[#211F1C] leading-relaxed">
            Send photos of the item on WhatsApp {config.whatsappPhone}. There is no walk-in address. You can also write through the{' '}
            <a
              href="/contact"
              onClick={(event) => {
                event.preventDefault();
                onOpenContact();
              }}
              className="font-headline font-bold text-[#0F3D9C] hover:text-[#E84A27]"
            >
              contact form
            </a>
            .
          </p>
          <WhatsAppLink
            message={CLAIM_MESSAGE}
            className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-headline text-xs font-bold px-4 py-2.5 rounded-[6px]"
            id="return-policy-whatsapp"
          >
            <MessageCircle aria-hidden="true" className="w-4 h-4 fill-white" />
            <span>WhatsApp {config.whatsappPhone}</span>
          </WhatsAppLink>
        </section>

        <section className="space-y-2">
          <h2 className="font-headline text-lg font-bold text-[#182232]">Shipping and payment</h2>
          <p className="font-body text-sm sm:text-base text-[#211F1C] leading-relaxed">
            Cash on delivery is the default payment.
          </p>
          <ul className="list-disc pl-5 space-y-1 font-body text-sm sm:text-base text-[#211F1C] leading-relaxed">
            {deliveryFactLines().map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="font-body text-sm sm:text-base text-[#211F1C] leading-relaxed">
            This is a replacement for a wrong item or transit damage. It is not a promise of free return shipping.
          </p>
        </section>
      </div>
    </article>
  );
};
