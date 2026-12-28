import { formatRupees } from './money';
import { roundUp } from './rate';

export type QuoteState = 'open' | 'agreed' | 'declined';

export type Quote = {
  id: number;
  name: string;
  /** May be empty. */
  client: string;
  /** The hours it was planned with. */
  hours: number;
  /** The price that was promised. It stays the same when the plan changes later. */
  price: number;
  state: QuoteState;
  /** What it really took, once the work is done. */
  realHours: number | null;
  /** The day it was saved. Unknown for quotes of version 1. */
  madeOn: string | null;
};

export const STATE_NAMES: Record<QuoteState, string> = { open: 'Open', agreed: 'Agreed', declined: 'Declined' };

/** Money that may come, and money that is agreed. */
export function quoteTotals(quotes: Quote[]): { open: number; agreed: number } {
  const sum = (state: QuoteState) => quotes.filter((quote) => quote.state === state).reduce((total, quote) => total + quote.price, 0);
  return { open: sum('open'), agreed: sum('agreed') };
}

/** What one hour of work really brought. */
export function realRate(price: number, realHours: number): number {
  return Math.round(price / realHours);
}

export type Offer = { amount: number; inDollars: boolean; /** Hours for a fixed price. Null when the amount is for one hour. */ hours: number | null };

/** An offer in any form as rupees for one hour. Zero when something is missing. */
export function offerPerHour({ amount, inDollars, hours }: Offer, rupeesPerDollar: number): number {
  const rupees = inDollars ? amount * rupeesPerDollar : amount;
  if (hours === null) return rupees;
  return hours > 0 ? rupees / hours : 0;
}

export function quoteMessage(quote: { name: string; hours: number; price: number }, dollars: string | null): string {
  const price = dollars ? `${formatRupees(quote.price)} (about ${dollars})` : formatRupees(quote.price);
  return `Quote for ${quote.name}: ${price}. This covers about ${quote.hours} hours of work, with time for changes.`;
}

export function rateMessage(hourly: number, dollars: string | null): string {
  return `My rate is ${formatRupees(hourly)} for one hour${dollars ? ` (about ${dollars})` : ''}, or ${formatRupees(roundUp(hourly * 8))} for a day of 8 hours.`;
}
