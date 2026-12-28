import { hourlyRate, limit, monthlyIncomeAt, paidHoursPerYear, planYear, projectPrice, quoteMessage, toDollars, type Plan } from '../rate';

const plan = (change: Partial<Plan> = {}): Plan => ({
  income: 150000,
  expenses: 25000,
  tax: 10,
  weeksOff: 6,
  hoursPerWeek: 40,
  billable: 60,
  rupeesPerDollar: 280,
  ...change,
});

test('only paid hours count: 46 weeks of 40 hours, 60% of them paid', () => {
  expect(paidHoursPerYear(plan())).toBe(1104);
});

test('a year must pay for the income, the tax and the costs', () => {
  const year = planYear(plan());
  expect(year).toMatchObject({ income: 1800000, expenses: 300000, paidHours: 1104 });
  expect(year.tax).toBeCloseTo(200000);
  expect(year.revenue).toBeCloseTo(2300000);
});

test('the rate is rounded up, never down', () => {
  expect(hourlyRate(plan())).toBe(2084); // 2083.33
  expect(hourlyRate(plan({ tax: 0, expenses: 0, income: 92000 }))).toBe(1000); // exact
});

test('there is no rate without paid hours', () => {
  expect(hourlyRate(plan({ hoursPerWeek: 0 }))).toBeNull();
  expect(hourlyRate(plan({ billable: 0 }))).toBeNull();
});

test('working at the rate reaches the goal, and one rupee less does not', () => {
  for (const change of [{}, { tax: 0 }, { tax: 35, weeksOff: 10 }, { billable: 33, hoursPerWeek: 27 }, { expenses: 0 }]) {
    const wanted = plan(change);
    const rate = hourlyRate(wanted)!;
    expect(monthlyIncomeAt(wanted, rate)).toBeGreaterThanOrEqual(wanted.income);
    expect(monthlyIncomeAt(wanted, rate - 1)).toBeLessThan(wanted.income);
  }
});

test('a low offer can be a loss, and a loss has no tax', () => {
  expect(monthlyIncomeAt(plan(), 1000)).toBe(60300);
  expect(monthlyIncomeAt(plan(), 100)).toBe(-15800);
});

test('a project price has time for changes', () => {
  expect(projectPrice(2084, 20, 25)).toBe(52100);
  expect(projectPrice(1000, 3, 10)).toBe(3300); // 3300.0000000000005 for a computer
});

test('dollars are rounded up to a cent', () => {
  expect(toDollars(2084, 280)).toBe('$7.45');
  expect(toDollars(2800000, 280)).toBe('$10,000.00');
  expect(toDollars(2084, 0)).toBeNull();
});

test('typed numbers stay inside what makes sense', () => {
  expect(limit('tax', 150)).toBe(90);
  expect(limit('weeksOff', 80)).toBe(51);
  expect(limit('income', 150000)).toBe(150000);
});

test('the quote names the work and the price', () => {
  const quote = { name: 'Logo design', hours: 20, price: 52100 };
  expect(quoteMessage(quote, '$186.08')).toBe(
    'Quote for Logo design: Rs 52,100 (about $186.08). This covers about 20 hours of work, with time for changes.',
  );
  expect(quoteMessage(quote, null)).toContain('Logo design: Rs 52,100.');
});
