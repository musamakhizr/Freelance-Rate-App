import { formatRupees } from './money';

/** Whole rupees, unless it says something else. */
export type Plan = {
  /** What you want to keep each month, after tax and costs. */
  income: number;
  /** Laptop, internet, software and so on, each month. */
  expenses: number;
  /** Percent of the profit. */
  tax: number;
  /** Holidays, Eid, illness: weeks without work in a year. */
  weeksOff: number;
  hoursPerWeek: number;
  /** Percent of the working hours that a client pays for. */
  billable: number;
  /** Rupees for one dollar. Zero hides the dollar amounts. */
  rupeesPerDollar: number;
};

export type YearPlan = { income: number; expenses: number; tax: number; revenue: number; paidHours: number };

export const LIMITS: Record<keyof Plan, number> = {
  income: 100_000_000,
  expenses: 100_000_000,
  tax: 90,
  weeksOff: 51,
  hoursPerWeek: 100,
  billable: 100,
  rupeesPerDollar: 100_000,
};

const WEEKS = 52;
const MONTHS = 12;

/** Keeps a typed number inside what makes sense: 150% tax becomes 90%. */
export function limit(field: keyof Plan, value: number): number {
  return Math.min(LIMITS[field], Math.max(0, value));
}

export function paidHoursPerYear(plan: Plan): number {
  return ((WEEKS - plan.weeksOff) * plan.hoursPerWeek * plan.billable) / 100;
}

/** What a whole year must bring in. Tax is paid on the profit, so costs are taken off first. */
export function planYear(plan: Plan): YearPlan {
  const income = plan.income * MONTHS;
  const expenses = plan.expenses * MONTHS;
  const profit = income / (1 - plan.tax / 100);
  return { income, expenses, tax: profit - income, revenue: profit + expenses, paidHours: paidHoursPerYear(plan) };
}

/** The lowest hourly rate that reaches the goal, rounded up to a whole rupee. `null` without paid hours. */
export function hourlyRate(plan: Plan): number | null {
  const { revenue, paidHours } = planYear(plan);
  return paidHours > 0 ? roundUp(revenue / paidHours) : null;
}

/** The other way round: what stays each month when a client pays `hourly`. Below zero is a loss. */
export function monthlyIncomeAt(plan: Plan, hourly: number): number {
  const profit = hourly * paidHoursPerYear(plan) - plan.expenses * MONTHS;
  const tax = Math.max(0, profit) * (plan.tax / 100);
  return Math.round((profit - tax) / MONTHS);
}

/** A fixed price: the hours you expect, plus extra time for changes, times your rate. */
export function projectPrice(hourly: number, hours: number, extraPercent: number): number {
  return roundUp(hourly * hours * (1 + extraPercent / 100));
}

/** Dollars with cents, rounded up. `null` when no exchange rate is set. */
export function toDollars(rupees: number, rupeesPerDollar: number): string | null {
  if (rupeesPerDollar <= 0) return null;
  const cents = roundUp((rupees / rupeesPerDollar) * 100);
  const whole = String(Math.floor(cents / 100)).replace(/\B(?=(\d{3})+$)/g, ',');
  return `$${whole}.${String(cents % 100).padStart(2, '0')}`;
}

export function quoteMessage(quote: { name: string; hours: number; price: number }, dollars: string | null): string {
  const price = dollars ? `${formatRupees(quote.price)} (about ${dollars})` : formatRupees(quote.price);
  return `Quote for ${quote.name}: ${price}. This covers about ${quote.hours} hours of work, with time for changes.`;
}

/** 0.1 + 0.2 is a little more than 0.3 for a computer. Without this, such dust would add a rupee. */
function roundUp(value: number): number {
  return Math.ceil(Number(value.toFixed(6)));
}
