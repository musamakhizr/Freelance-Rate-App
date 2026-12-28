# Freelance Rate

Find the hourly rate that really pays for your life, and the price of a project.

<img src="docs/screenshots/rate.png" width="200" alt="The rate and where one hour goes"> <img src="docs/screenshots/plan.png" width="200" alt="Changing the plan"> <img src="docs/screenshots/projects.png" width="200" alt="All quotes"> <img src="docs/screenshots/project.png" width="200" alt="One project with its real hours">

<img src="docs/screenshots/quote.png" width="200" alt="A new quote"> <img src="docs/screenshots/offer.png" width="200" alt="Checking an offer"> <img src="docs/screenshots/what-if.png" width="200" alt="Trying another plan"> <img src="docs/screenshots/rate-dark.png" width="200" alt="The rate in the dark theme">

## How it works

```mermaid
flowchart TD
  plan["Write income, costs, tax and working time"] --> rate["Lowest price for one hour"]
  plan --> store[("Plan is saved on the phone")]
  rate --> offer["Type an offer"]
  offer --> enough{"Does it reach the goal?"}
  enough -->|"Yes"| fine["That reaches your goal"]
  enough -->|"No"| missing["Shows how much is missing each month"]
  rate --> quote["Hours of a project plus extra time"]
  quote --> price[("Quote is saved with its fixed price")]
  price --> message["Message for WhatsApp"]
  message --> state{"Did the client agree?"}
  state -->|"Yes"| real["Write down the real hours and see what one hour brought"]
  state -->|"No"| declined["Marked as declined"]
```

The paid hours of a year must bring in your income, the tax on it and your costs, always rounded up.

## What it does

- Work out the lowest hourly rate from income, costs, tax, weeks off, weekly hours and the paid part of these hours.
- Show the rate in dollars too, and where the money of one hour goes.
- Tell what an offer means for the month: by the hour or as a fixed price, in rupees or dollars.
- Try another plan, for example two more weeks off, and see what the rate must be.
- Price a project with extra time for changes, and keep the promised price.
- Follow each quote: open, agreed or declined.
- Write down the real hours and see whether the project was worth it.
- Write a quote or your rate for WhatsApp.
- Save a backup and restore it. Light and dark theme.

**Server:** none, because your income and your prices are private, and the sums need no internet.

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer.

```
cd mobile
npm install
npm start
```

Then press `w` for the browser, or scan the QR code with Expo Go on your phone. The phone and the computer must be in the same Wi-Fi.

## Check it

```
cd mobile
npm run check
```

This runs the type check and the unit tests.

## Built with

React Native and Expo SDK 58, TypeScript, Expo Router, Reanimated, Gesture Handler, and SQLite on the phone.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why
- [Privacy](docs/PRIVACY.md): what is saved, and where
- [Changes](CHANGELOG.md): what is new in each version

## Limits

- One percentage stands for all taxes. Real tax rules have steps and exceptions, so ask a tax adviser.
- The dollar rate is typed in by hand.
- The data is only on the phone. Save a backup in the settings now and then.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
