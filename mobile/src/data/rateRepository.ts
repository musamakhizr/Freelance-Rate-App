import type { SQLiteDatabase } from 'expo-sqlite';

import type { Plan } from '../domain/rate';

export type Quote = { id: number; name: string; hours: number; price: number };

export async function loadPlan(db: SQLiteDatabase): Promise<Plan> {
  const plan = await db.getFirstAsync<Plan>(
    `SELECT income, expenses, tax, weeks_off AS weeksOff, hours_per_week AS hoursPerWeek, billable,
            rupees_per_dollar AS rupeesPerDollar FROM plan`,
  );
  if (!plan) throw new Error('The plan is missing');
  return plan;
}

export async function savePlan(db: SQLiteDatabase, plan: Plan): Promise<void> {
  await db.runAsync(
    `UPDATE plan SET income = ?, expenses = ?, tax = ?, weeks_off = ?, hours_per_week = ?, billable = ?, rupees_per_dollar = ?`,
    plan.income,
    plan.expenses,
    plan.tax,
    plan.weeksOff,
    plan.hoursPerWeek,
    plan.billable,
    plan.rupeesPerDollar,
  );
}

export function listQuotes(db: SQLiteDatabase): Promise<Quote[]> {
  return db.getAllAsync<Quote>('SELECT id, name, hours, price FROM quotes ORDER BY id DESC');
}

export async function addQuote(db: SQLiteDatabase, quote: Omit<Quote, 'id'>): Promise<void> {
  await db.runAsync('INSERT INTO quotes (name, hours, price) VALUES (?, ?, ?)', quote.name, quote.hours, quote.price);
}

export async function removeQuote(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM quotes WHERE id = ?', id);
}

/** Puts a removed quote back in the same place. */
export async function restoreQuote(db: SQLiteDatabase, quote: Quote): Promise<void> {
  await db.runAsync('INSERT INTO quotes (id, name, hours, price) VALUES (?, ?, ?, ?)', quote.id, quote.name, quote.hours, quote.price);
}
