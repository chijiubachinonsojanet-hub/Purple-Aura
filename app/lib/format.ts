import type { Price } from "~/types/content";

const basisSuffix: Record<Price["basis"], string> = {
  fixed: "",
  from: "",
  "per-hour": " / hour",
  "per-day": " / day",
  "per-month": " / month",
};

/** "From $2,500", "$80 / hour", or "Priced on request" for null. */
export function formatPrice(price: Price | null): string {
  if (!price) return "Priced on request";
  const amount = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: price.currency,
    currencyDisplay: "narrowSymbol", // "$200", not "US$200"
    maximumFractionDigits: 0,
  }).format(price.amount);
  return `${price.basis === "from" ? "From " : ""}${amount}${basisSuffix[price.basis]}`;
}

export const isExternalUrl = (href: string) => /^(https?:)?\/\//.test(href);

/** mailto:, tel: and similar links that must render as a plain <a>. */
export const isProtocolUrl = (href: string) => /^(mailto|tel|sms):/.test(href);
