import React from 'react';
import { CheckCircle2, MessageCircle, ArrowRight } from 'lucide-react';
import { Order } from '../types';
import { WhatsAppLink } from './WhatsAppLink';
import { freeDeliveryLabel, rsLabel } from '../config';
import { orderSummaryText, paymentLabel } from '../lib/orders';

interface OrderSuccessModalProps {
  order: Order | null;
  onClose: () => void;
  onContinueShopping: () => void;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  order,
  onClose,
  onContinueShopping,
}) => {
  if (!order) return null;

  const payment = order.paymentMethod === 'cod' ? 'Cash on Delivery' : paymentLabel(order.paymentMethod);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 overflow-y-auto">
      <div
        className="bg-[#F6F3EC] rounded-[6px] max-w-lg w-full border border-[#DCD7CC] shadow-[0px_4px_0px_rgba(24,34,50,0.2)] overflow-hidden relative my-auto"
        id="order-success-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-confirmation-title"
      >
        <div className="bg-[#182232] text-white p-6">
          <CheckCircle2 aria-hidden="true" className="w-8 h-8 text-white stroke-2" />
          <h2 id="order-confirmation-title" className="font-headline text-2xl font-extrabold mt-3">
            Order {order.id}
          </h2>
          <p className="text-sm text-[#C8CFD8] mt-2">
            We will confirm on WhatsApp or phone.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <p className="text-sm text-[#211F1C] leading-relaxed">
            {order.shippingFee > 0 ? (
              <>
                Total {rsLabel(order.total)}, including delivery {rsLabel(order.shippingFee)}.
              </>
            ) : (
              <>
                Total {rsLabel(order.total)}. Delivery is free because the subtotal is {freeDeliveryLabel()} or more.
              </>
            )}
          </p>
          <p className="text-sm text-[#5A6270]">
            Payment: {payment}. {order.customer.fullName}, {order.customer.city}.
          </p>
          <ul className="text-sm text-[#211F1C] space-y-1">
            {order.items.map((item) => (
              <li key={item.product.id}>
                {item.quantity} x {item.product.title} ({rsLabel(item.product.price * item.quantity)})
              </li>
            ))}
          </ul>

          <WhatsAppLink
            message={orderSummaryText(order)}
            className="w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-headline text-sm font-bold py-3 rounded-[6px] flex items-center justify-center gap-2 border-[1.5px] border-[#182232]"
            id="btn-whatsapp-priority-confirm"
          >
            <MessageCircle aria-hidden="true" className="w-4 h-4 fill-white" />
            <span>Send this order on WhatsApp</span>
          </WhatsAppLink>

          <button
            type="button"
            onClick={() => {
              onClose();
              onContinueShopping();
            }}
            className="w-full bg-[#182232] text-white font-headline text-xs font-bold py-2.5 rounded-[6px] flex items-center justify-center gap-1.5 cursor-pointer"
            id="btn-continue-shopping-after-order"
          >
            <span>Continue shopping</span>
            <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
