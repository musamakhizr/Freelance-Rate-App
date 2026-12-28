# Freelance Rate: architecture

## Overview

One app on one phone. There is no server.

```
mobile/
  src/app/           the pages and tabs (Expo Router), one short file for each address
  src/brand.ts       name and colours of the app
  src/store.ts       the data for all screens, and one queue for changes
  src/domain/        the rate, the offer and the project price: plain functions with tests
  src/data/          reads and writes the database
  src/features/      the screens and their parts
  src/kit/           colours, motion and components, the same in all my apps
```

The parts depend on each other in one direction:

```
features  ->  data  ->  domain
```

`domain` knows nothing about screens, storage or React. So the sums can be tested in milliseconds, and the look can change without touching a rule.

## Decisions

### One formula, checked in both directions

The rate comes from the yearly plan. The offer check goes the other way: from a rate to the monthly income. A test checks that the rate reaches the goal and that one rupee less does not, for several plans.

### Rounding hides no computer dust

1,000 × 3 × 1.1 is 3,300.0000000000005 for a computer, and rounding up would add a rupee. `roundUp` cuts such dust first.

### A quote keeps its price

The price was promised to somebody. So it is stored, not worked out again when the plan changes.

### No row means no plan

A new person has no plan, so the table is empty and the rate is unknown. The screens say what is missing. They do not show a rate that was made from guesses.

### Every offer becomes one number

By the hour or as a fixed price, in rupees or in dollars: all of them are turned into rupees for one hour first. So there is one comparison, not four.

### “Start” deletes examples, never a plan

Only a new installation gets invented examples, and the database remembers that. Someone who comes from version 1 sees the welcome pages too, and keeps everything.

### The text of a field is kept while typing

“6.” must be able to become “6.5”. The field shows the draft until it is left, and then the number that is really used.

### SQLite on the phone, and a queue for writes

The database enforces its own limits with CHECK, UNIQUE and foreign keys, so wrong data cannot get in. The store runs one change after another. If one fails, a message says so and the screen shows what is really saved.

### One kit for all screens

`src/kit` has the colours, motion, buttons, sheets, charts, the welcome pages and the settings. It is developed in a project of its own and copied into the app, so this repository works alone. Nothing in the kit knows this app: colours come from `src/brand.ts`. Every pair of text and background colour is tested for a contrast of 4.5 to 1, in the light and the dark theme.

### Motion explains, it does not decorate

A sheet follows the finger, a new row fades in, a bar grows to its value. Movement runs on the UI thread with Reanimated and takes about a quarter of a second. When the phone asks for less motion, there is less motion.

### A backup is a plain file

The settings can save all tables as one JSON file and bring them back. The file names the app and the version of the database. A file of another app or of a newer version is refused before anything is changed, and restoring is one transaction: everything or nothing.

## Changing the database

Add a new entry to `MIGRATIONS` in `src/data/database.ts`. Never edit an entry that people already have on their phones. The app runs the missing ones at the next start, each in one transaction.
