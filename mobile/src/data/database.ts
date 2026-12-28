import type { SQLiteDatabase } from 'expo-sqlite';

import { migrate } from '../kit/data/database';
import { EXAMPLES } from './examples';

export const DATABASE_NAME = 'freelance-rate.db';

/**
 * Each entry moves the database one version up. Never edit an entry that has shipped: add a new one.
 */
const MIGRATIONS = [
  `CREATE TABLE plan (
     -- There is only one plan, so there can be only one row.
     id INTEGER PRIMARY KEY CHECK (id = 1),
     income REAL NOT NULL CHECK (income >= 0),
     expenses REAL NOT NULL CHECK (expenses >= 0),
     tax REAL NOT NULL CHECK (tax BETWEEN 0 AND 90),
     weeks_off REAL NOT NULL CHECK (weeks_off BETWEEN 0 AND 51),
     hours_per_week REAL NOT NULL CHECK (hours_per_week BETWEEN 0 AND 100),
     billable REAL NOT NULL CHECK (billable BETWEEN 0 AND 100),
     rupees_per_dollar REAL NOT NULL CHECK (rupees_per_dollar >= 0)
   );

   CREATE TABLE quotes (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     name TEXT NOT NULL,
     hours REAL NOT NULL CHECK (hours > 0),
     -- The price that was promised. It stays the same when the plan changes later.
     price INTEGER NOT NULL CHECK (price > 0)
   );

   -- Invented examples, so the first screen is not empty.
   INSERT INTO plan VALUES (1, 150000, 25000, 10, 6, 40, 60, 280);
   INSERT INTO quotes (name, hours, price) VALUES ('Bakery website', 40, 104200);`,

  // Since version 2 a quote knows its client, how it ended, and the hours it really took.
  `ALTER TABLE quotes ADD COLUMN client TEXT NOT NULL DEFAULT '';
   ALTER TABLE quotes ADD COLUMN state TEXT NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'agreed', 'declined'));
   ALTER TABLE quotes ADD COLUMN real_hours REAL CHECK (real_hours > 0);
   -- Empty for the quotes of version 1: nobody wrote down their day.
   ALTER TABLE quotes ADD COLUMN made_on TEXT;

   -- One row while the app may hold invented examples: only after a new installation.
   CREATE TABLE examples (id INTEGER PRIMARY KEY CHECK (id = 1));`,
];

/** What the person has written. For backup, restore and delete. Without its one row there is no plan yet. */
export const TABLES = ['plan', 'quotes', 'examples'];

export async function prepareDatabase(db: SQLiteDatabase): Promise<void> {
  const before = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  await migrate(db, MIGRATIONS);
  // Only a new installation gets examples. Whoever used version 1 keeps exactly what they had.
  if (!before?.user_version) await db.withTransactionAsync(() => db.execAsync(EXAMPLES));
}
