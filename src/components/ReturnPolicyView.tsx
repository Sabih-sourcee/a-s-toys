import React from 'react';
import { config } from '../config';
import { SHOP } from '../data/homeFaq';

interface ReturnPolicyViewProps {
  onOpen: (path: string) => void;
}

export const ReturnPolicyView: React.FC<ReturnPolicyViewProps> = ({ onOpen }) => {
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16" id="return-policy">
      <nav className="text-sm text-[#5A6270] mb-6">
        <a
          href="/"
          onClick={(event) => {
            event.preventDefault();
            onOpen('/');
          }}
          className="hover:text-[#E84A27]"
        >
          Home
        </a>
        <span> / </span>
        <span>Return policy</span>
      </nav>
      <h1 className="font-headline text-3xl sm:text-4xl font-extrabold text-[#182232] tracking-[-0.03em]">
        Return policy
      </h1>
      <div className="mt-6 space-y-4 text-sm sm:text-base leading-relaxed text-[#211F1C]">
        <p>A &amp; S Toys offers a {config.exchangePolicy}.</p>
        <p>{SHOP.deliveryNote}</p>
        <p>
          Read the shop facts on{' '}
          <a
            href="/about"
            onClick={(event) => {
              event.preventDefault();
              onOpen('/about');
            }}
            className="font-headline font-bold text-[#0F3D9C] hover:text-[#E84A27]"
          >
            About
          </a>
          {' '}or send a question from{' '}
          <a
            href="/contact"
            onClick={(event) => {
              event.preventDefault();
              onOpen('/contact');
            }}
            className="font-headline font-bold text-[#0F3D9C] hover:text-[#E84A27]"
          >
            Contact
          </a>
          .
        </p>
      </div>
    </section>
  );
};
