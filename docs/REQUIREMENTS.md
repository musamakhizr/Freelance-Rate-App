# Freelance Rate: requirements

Version 2.0, 28 December 2026

## 1. Purpose

**Problem.** Many freelancers divide a salary by working hours. They forget tax, costs, holidays and the hours no client pays for, and so they work below their own price.

**Users.** Freelancers and people who start to freelance, also those who are paid in dollars.

**Goal.** One look shows the lowest rate that is enough. Every offer and every project can be compared with it.

## 2. User stories

- As a new freelancer I find out what I must ask for one hour.
- As a freelancer with an offer I see what is left each month before I say yes.
- As a freelancer with a project I turn hours into a fixed price and send it.
- As a freelancer after a project I see what one hour really brought, and plan the next one better.

## 3. Functional requirements

| No. | The app must | It is right when | Checked by |
|---|---|---|---|
| FR-1 | Work out the lowest hourly rate from income, costs, tax, weeks off, weekly hours and the paid part of these hours. | The example gives Rs 2,084. One rupee less does not reach the goal. | Unit test and browser check |
| FR-2 | Show the rate in dollars too. | It uses the rate that was typed in and rounds up to a cent. Zero hides the dollars. | Unit test and browser check |
| FR-3 | Show where the money of one hour goes. | For you, costs and tax add up to the rate. | Browser check |
| FR-4 | Keep typed numbers inside sensible limits. | 150% tax becomes 90%. Without paid hours it says so and shows no rate. | Unit test and browser check |
| FR-5 | Tell what an offer means for the month. | It shows what is left, and how much is missing to the goal. A loss is called a loss. The offer can be for one hour or a fixed price, in rupees or dollars. | Unit test and browser check |
| FR-6 | Price a project with extra time for changes. | Hours times rate plus 10, 25 or 50 percent, rounded up. | Unit test and browser check |
| FR-7 | Save quotes with a client, change them, remove them, and undo the removal for six seconds. | A saved price stays the same when the plan changes. | Browser check |
| FR-8 | Write a quote for WhatsApp. | WhatsApp opens with the text. The person chooses the chat and presses send. | Unit test for the text; browser check for the link. Not checked with WhatsApp on a phone yet |
| FR-9 | Follow a quote as open, agreed or declined. | The sums of open and agreed quotes stand at the top. | Unit test and browser check |
| FR-10 | Compare the planned with the real hours of an agreed project. | Rs 60,000 for 32 hours is Rs 1,875 an hour, Rs 209 below the rate. | Unit test and browser check |
| FR-11 | Try another plan without saving it. | It shows the new rate and the difference. One button takes it over, and Undo takes it back. | Browser check |
| FR-12 | Write the own rate for WhatsApp. | The text has the price for an hour and for a day. | Unit test and browser check |
| FR-13 | Welcome a new person, who starts empty or with examples. | Without a plan each page says what comes first, and no rate is shown. “Start” never deletes the plan and quotes of someone who used version 1. | Browser check for a new installation, script with an old database |
| FR-14 | Save, delete and restore all data. | After deleting and restoring, the rate and the quotes are the same. A backup of another app is refused. | Unit test and browser check |

“Unit test” means the tests in this repository. “Browser check” means a script that used the web version like a person. None of the points has been checked on a real phone yet.

## 4. Rules

- Year = 52 weeks minus weeks off. Paid hours = weeks × weekly hours × paid part.
- Profit needed = income ÷ (1 − tax). The year must bring in profit plus costs, because tax is paid on the profit.
- Everything is rounded up to the next rupee, so the goal is always reached.
- A loss has no tax.

## 5. Data

| Table | Content |
|---|---|
| plan | one row, or none before the first plan: income, expenses, tax, weeks_off, hours_per_week, billable, rupees_per_dollar |
| quotes | id, name, client, hours, price (the promised one, not worked out again), state, real_hours, made_on |
| examples | one row after a new installation, while the examples may still be there |

The welcome pages offer an invented plan and four quotes to look around. “Start” removes them. Whoever comes from version 1 keeps everything and gets no examples.

## 6. Quality requirements

| Topic | Requirement |
|---|---|
| Offline | Everything works without internet. Only WhatsApp itself needs it. |
| Data | The data stays on the phone. The app sends nothing anywhere by itself. |
| Safe saving | Changes are saved one after another, in the order they were made. If saving fails, a message says so. |
| Backup | All data can be saved as a file, deleted, and restored. A wrong file changes nothing. |
| Light and dark | Follows the phone, or the choice in the settings. Text has a contrast of at least 4.5 to 1 in both. |
| Motion | Short, and less of it when the phone asks for less motion. |
| Small screens | Works from 360 points wide, without scrolling sideways. |
| Accessibility | Every button and field has a spoken name. State is never shown by colour alone where a mistake would matter. |
| Language | Short, plain English. Amounts in rupees. |
| Platforms | Android 7 or newer, iOS 16.4 or newer, and current browsers. |

## 7. Not part of version 2

- Tax tables of any country: the person types one percentage
- Live exchange rates
- Several saved plans
- Measuring the time of a project
- Invoices

## 8. Known limits

- One percentage stands for all taxes. Real tax rules have steps and exceptions, so ask a tax adviser.
- The dollar rate is typed in by hand.
- The backup is a file that the person saves. Nothing is copied to a server automatically.
