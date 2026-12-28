# Freelance Rate

Find the hourly rate that really pays for your life, and the price of a project.

<img src="docs/screenshots/rate.png" width="240" alt="The rate and the plan"> <img src="docs/screenshots/quote.png" width="240" alt="A project price">

## What it does

- Work out the lowest hourly rate from income, costs, tax, weeks off, weekly hours and the paid part of these hours.
- Show the rate in dollars too.
- Show where the money of one hour goes.
- Keep typed numbers inside sensible limits.
- Tell what an offer means for the month.
- Price a project with extra time for changes.
- Save quotes, remove them, and undo the removal for six seconds.
- Write a quote for WhatsApp.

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

React Native and Expo SDK 58, TypeScript, and SQLite on the phone.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why

## Limits

- One percentage stands for all taxes. Real tax rules have steps and exceptions, so ask a tax adviser.
- The dollar rate is typed in by hand.
- If the phone is lost, the data is lost too. There is no backup yet.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
