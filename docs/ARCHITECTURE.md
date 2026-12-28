# Freelance Rate: architecture

## Overview

One app on one phone. There is no server.

```
mobile/
  App.tsx            fonts, database and first screen
  src/domain/        the rate, the offer and the project price: plain functions with tests
  src/data/          reads and writes the database
  src/features/      the screens and their parts
  src/ui/            buttons, fields and cards in the look of the app
```

The parts depend on each other in one direction:

```
features  ->  data  ->  domain
```

`domain` knows nothing about screens, storage or React. So the sums can be tested in milliseconds, and the look can change without touching a rule.

## Decisions

### One formula, checked in both directions

The rate comes from the yearly plan. The offer card goes the other way: from a rate to the monthly income. A test checks that the rate reaches the goal and that one rupee less does not, for several plans.

### Rounding hides no computer dust

1,000 × 3 × 1.1 is 3,300.0000000000005 for a computer, and rounding up would add a rupee. `roundUp` cuts such dust first.

### A quote keeps its price

The price was promised to somebody. So it is stored, not worked out again when the plan changes.

### The text of a field is kept while typing

“6.” must be able to become “6.5”. The field shows the draft until it is left, and then the number that is really used.

### SQLite on the phone, and a queue for writes

The database enforces its own limits with CHECK, UNIQUE and foreign keys, so wrong data cannot get in. `useWriteQueue` runs one write after another and keeps a failure for the screen to show.

### The look is part of the app

The files in `src/ui` are small and belong to this app alone. A shared library would tie projects together that have nothing else in common.

## Changing the database

Add a new entry to `MIGRATIONS` in `src/data/database.ts`. Never edit an entry that people already have on their phones. The app runs the missing ones at the next start, each in one transaction.
