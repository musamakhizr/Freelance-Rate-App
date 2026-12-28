import { useState } from 'react';

import { formatRupees } from '../domain/money';
import { parseAmount } from '../domain/number';
import { offerPerHour } from '../domain/quotes';
import { monthlyIncomeAt, type Plan } from '../domain/rate';
import { Card } from '../kit/components/Card';
import { Segments } from '../kit/components/Choices';
import { Field } from '../kit/components/Field';
import { Badge } from '../kit/components/List';
import { Meter } from '../kit/components/Progress';
import { Text } from '../kit/components/Text';
import { useTheme } from '../kit/theme/ThemeProvider';

const FORMS = [
  { value: 'hour', label: 'For one hour' },
  { value: 'project', label: 'Fixed price' },
] as const;
const MONEY = [
  { value: 'rupees', label: 'Rupees' },
  { value: 'dollars', label: 'Dollars' },
] as const;

/** Answers the question before a yes: what does this offer mean for my month? */
export function OfferCheck({ plan, hourly }: { plan: Plan; hourly: number }) {
  const { colors } = useTheme();
  const [form, setForm] = useState<'hour' | 'project'>('hour');
  const [money, setMoney] = useState<'rupees' | 'dollars'>('rupees');
  const [amountText, setAmountText] = useState('');
  const [hoursText, setHoursText] = useState('');

  const perHour = offerPerHour(
    { amount: parseAmount(amountText), inDollars: money === 'dollars', hours: form === 'project' ? parseAmount(hoursText) : null },
    plan.rupeesPerDollar,
  );
  const monthly = monthlyIncomeAt(plan, perHour);
  const missing = plan.income - monthly;

  return (
    <>
      <Card title="The offer">
        <Segments label="Kind of offer" options={[...FORMS]} value={form} onChange={setForm} />
        {plan.rupeesPerDollar > 0 ? <Segments label="Currency" options={[...MONEY]} value={money} onChange={setMoney} /> : null}
        <Field label={form === 'hour' ? 'Offer for one hour' : 'Price for the project'} prefix={money === 'dollars' ? '$' : 'Rs'} placeholder="0" keyboardType="decimal-pad" value={amountText} onChangeText={setAmountText} />
        {form === 'project' ? <Field label="Hours it will take" placeholder="0" keyboardType="decimal-pad" hint="Be honest, and count changes too." value={hoursText} onChangeText={setHoursText} /> : null}
      </Card>
      {perHour > 0 ? (
        <Card testID="offer-result">
          <Text variant="small" mute>{monthly < 0 ? 'If all your work paid this, you would lose' : 'If all your work paid this, you would keep'}</Text>
          <Text variant="title" color={monthly < 0 ? colors.bad : colors.ink}>{`${formatRupees(Math.abs(monthly))} a month`}</Text>
          <Meter label="Part of your goal" value={Math.min(Math.max(0, monthly), plan.income)} limit={plan.income} color={missing > 0 ? colors.warn : colors.good} />
          <Badge label={missing > 0 ? `${formatRupees(missing)} below your goal` : 'That reaches your goal'} tone={missing > 0 ? 'bad' : 'good'} />
          <Text variant="small" mute>{`The offer is ${formatRupees(perHour)} an hour. Your lowest rate is ${formatRupees(hourly)}.`}</Text>
        </Card>
      ) : (
        <Text mute style={{ textAlign: 'center' }}>Type the offer to see what stays in your pocket.</Text>
      )}
    </>
  );
}
