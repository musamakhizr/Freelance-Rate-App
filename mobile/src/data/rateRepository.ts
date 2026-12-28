import type { SQLiteDatabase } from 'expo-sqlite';

import type { Quote } from '../domain/quotes';
import type { Plan } from '../domain/rate';

/** Without a plan there is no rate yet: the person has just started, or deleted everything. */
export type Work = { plan: Plan | null; quotes: Quote[]; hasExamples: boolean };

export async function loadWork(db: SQLiteDatabase): Promise<Work> {
  return {
    plan: await db.getFirstAsync<Plan>(
      `SELECT income, expenses, tax, weeks_off AS weeksOff, hours_per_week AS hoursPerWeek, billable,
              rupees_per_dollar AS rupeesPerDollar FROM plan`,
    ),
    quotes: await db.getAllAsync<Quote>('SELECT id, name, client, hours, price, state, real_hours AS realHours, made_on AS madeOn FROM quotes ORDER BY id DESC'),
    hasExamples: (await db.getFirstAsync('SELECT id FROM examples')) !== null,
  };
}

export async function savePlan(db: SQLiteDatabase, plan: Plan): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO plan (id, income, expenses, tax, weeks_off, hours_per_week, billable, rupees_per_dollar) VALUES (1, ?, ?, ?, ?, ?, ?, ?)`,
    plan.income,
    plan.expenses,
    plan.tax,
    plan.weeksOff,
    plan.hoursPerWeek,
    plan.billable,
    plan.rupeesPerDollar,
  );
}

/** Also puts a removed quote back in its old place, because it brings its id. A new one has the id null. */
export async function saveQuote(db: SQLiteDatabase, quote: Omit<Quote, 'id'> & { id: number | null }): Promise<void> {
  await db.runAsync(
    'INSERT OR REPLACE INTO quotes (id, name, client, hours, price, state, real_hours, made_on) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    quote.id,
    quote.name,
    quote.client,
    quote.hours,
    quote.price,
    quote.state,
    quote.realHours,
    quote.madeOn,
  );
}

export async function removeQuote(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM quotes WHERE id = ?', id);
}
