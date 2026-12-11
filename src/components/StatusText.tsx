import { CheckCircle2, Info, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import type { PriceStatus, VerificationStatus } from '../types';

export function VerificationLabel({ status }: { status: VerificationStatus }) {
  if (status === 'VERIFIED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5E20]">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>VERIFIED CURRENT MARKET PRICE</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A5C00]">
      <Info className="w-3.5 h-3.5 shrink-0 text-[#B78B00]" />
      <span>DEMO DATA</span>
    </span>
  );
}

export function PriceMovementLabel({ status }: { status: PriceStatus }) {
  if (status === 'Price Increased') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
        <TrendingUp className="w-3.5 h-3.5 shrink-0" />
        <span>Price Increased</span>
      </span>
    );
  }
  if (status === 'Price Decreased') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2E7D32]">
        <TrendingDown className="w-3.5 h-3.5 shrink-0" />
        <span>Price Decreased</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#525252]">
      <Minus className="w-3.5 h-3.5 shrink-0" />
      <span>Stable Price</span>
    </span>
  );
}
