import { offerPerHour, quoteMessage, quoteTotals, rateMessage, realRate, type Quote } from '../quotes';

const quote = (change: Partial<Quote>): Quote => ({ id: 1, name: 'Work', client: '', hours: 10, price: 1000, state: 'open', realHours: null, madeOn: null, ...change });

test('open and agreed money are counted apart, declined quotes not at all', () => {
  expect(quoteTotals([quote({}), quote({ price: 500 }), quote({ price: 70, state: 'agreed' }), quote({ price: 9000, state: 'declined' })])).toEqual({ open: 1500, agreed: 70 });
  expect(quoteTotals([])).toEqual({ open: 0, agreed: 0 });
});

test('more hours than planned make each hour cheaper', () => {
  expect(realRate(31260, 12)).toBe(2605);
  expect(realRate(31260, 18)).toBe(1737);
});

test('an offer is compared by the hour, in any form', () => {
  expect(offerPerHour({ amount: 1000, inDollars: false, hours: null }, 280)).toBe(1000);
  expect(offerPerHour({ amount: 5, inDollars: true, hours: null }, 280)).toBe(1400);
  expect(offerPerHour({ amount: 40000, inDollars: false, hours: 20 }, 280)).toBe(2000);
  expect(offerPerHour({ amount: 100, inDollars: true, hours: 20 }, 280)).toBe(1400);
  expect(offerPerHour({ amount: 40000, inDollars: false, hours: 0 }, 280)).toBe(0);
});

test('the quote names the work and the price', () => {
  const quote = { name: 'Logo design', hours: 20, price: 52100 };
  expect(quoteMessage(quote, '$186.08')).toBe(
    'Quote for Logo design: Rs 52,100 (about $186.08). This covers about 20 hours of work, with time for changes.',
  );
  expect(quoteMessage(quote, null)).toContain('Logo design: Rs 52,100.');
});

test('the rate can be sent as one sentence', () => {
  expect(rateMessage(2084, '$7.45')).toBe('My rate is Rs 2,084 for one hour (about $7.45), or Rs 16,672 for a day of 8 hours.');
  expect(rateMessage(2084, null)).not.toContain('$');
});
