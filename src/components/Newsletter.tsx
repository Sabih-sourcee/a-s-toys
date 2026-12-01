import React, { useState } from 'react';
import { useForm, ValidationError } from '@formspree/react';
import { CheckCircle2 } from 'lucide-react';
import { config } from '../config';

/**
 * Wholesale / restock enquiry. Posts to the contact Formspree id.
 * This is not a mailing list and must not claim a saved signup.
 */
export const Newsletter: React.FC = () => {
  const [state, handleSubmit] = useForm(config.contactFormId);
  const [contact, setContact] = useState('');
  const [note, setNote] = useState('');

  return (
    <section className="bg-[#F6F3EC]" id="newsletter">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="border-[1.5px] border-[#182232] rounded-[6px] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0px_3px_0px_#182232]">
          <div className="max-w-md">
            <h2 className="font-headline text-[20px] sm:text-[24px] font-extrabold text-[#182232] tracking-[-0.03em]">
              Wholesale and restock enquiries
            </h2>
            <p className="font-body text-sm text-[#5A6270] mt-1.5 leading-relaxed">
              This is not a mailing list. Send a wholesale or restock enquiry and we will reply by email or WhatsApp.
            </p>
          </div>

          {!config.contactFormId ? (
            <p className="text-sm font-headline font-bold text-[#182232]">
              Use the contact page to send a wholesale or restock enquiry.
            </p>
          ) : state.succeeded ? (
            <div className="bg-[#EDE8DD] border-[1.5px] border-[#182232] px-5 py-3.5 rounded-[6px] flex items-center gap-2 text-[#182232] font-headline text-sm font-bold shrink-0" role="status">
              <CheckCircle2 aria-hidden="true" className="w-5 h-5 text-[#E84A27] shrink-0" />
              Enquiry sent. We will reply by email or WhatsApp.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3 w-full lg:max-w-sm">
              <input type="hidden" name="_subject" value="A & S Toys wholesale / restock enquiry" />
              <input type="hidden" name="enquiry" value="wholesale / restock" />
              <div>
                <label htmlFor="newsletter-contact-input" className="sr-only">
                  WhatsApp number or email
                </label>
                <input
                  id="newsletter-contact-input"
                  type="text"
                  name="contact"
                  required
                  placeholder="03XX-XXXXXXX or you@email.com"
                  value={contact}
                  onChange={(event) => setContact(event.target.value)}
                  className="w-full px-4 py-3 bg-[#EDE8DD] text-[#182232] placeholder-[#5A6270]/60 rounded-[6px] text-sm font-body border-[1.5px] border-[#182232] outline-none focus:border-[#E84A27] min-h-[44px]"
                />
              </div>
              <div>
                <label htmlFor="newsletter-note" className="sr-only">
                  What you need
                </label>
                <input
                  id="newsletter-note"
                  type="text"
                  name="message"
                  placeholder="Wholesale or restock note (optional)"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  className="w-full px-4 py-3 bg-[#EDE8DD] text-[#182232] placeholder-[#5A6270]/60 rounded-[6px] text-sm font-body border-[1.5px] border-[#182232] outline-none focus:border-[#E84A27] min-h-[44px]"
                />
              </div>
              {contact.includes('@') ? <input type="hidden" name="email" value={contact.trim()} /> : null}
              <ValidationError errors={state.errors} className="text-sm font-bold text-[#E84A27]" />
              <button
                type="submit"
                disabled={state.submitting}
                className="btn-primary px-6 py-3 cursor-pointer disabled:opacity-50"
                id="newsletter-submit-btn"
              >
                {state.submitting ? 'Sending...' : 'Send enquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
