import type { SQLiteDatabase } from 'expo-sqlite';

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
];

export async function prepareDatabase(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  for (let version = row?.user_version ?? 0; version < MIGRATIONS.length; version++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[version]!);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
