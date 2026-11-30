import React from 'react';
import { deliveryFactLines } from '../config';

/** Cash on delivery, fee, window, free-delivery threshold, replacement, and courier. */
export const DeliveryFacts: React.FC<{ id?: string; className?: string }> = ({ id, className }) => (
  <ul id={id} className={className ?? 'mt-2 space-y-0.5 text-xs leading-relaxed text-[#211F1C]'}>
    {deliveryFactLines().map((line) => (
      <li key={line}>{line}</li>
    ))}
  </ul>
);
