/** Invented data for a look around. The days count back from today, so no screen is empty. */
export const EXAMPLES = `
  INSERT INTO quotes (name, client, hours, price, state, real_hours, made_on) VALUES
    ('Menu card', 'Lahore Grill', 8, 20840, 'declined', NULL, date('now', 'localtime', '-24 days')),
    ('Product photos', 'Noor Printing', 12, 31260, 'agreed', 18, date('now', 'localtime', '-15 days')),
    ('Shop logo', 'Sana', 10, 26050, 'open', NULL, date('now', 'localtime', '-3 days'));
  INSERT INTO examples VALUES (1);
`;
