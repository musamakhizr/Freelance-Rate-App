import { useState } from 'react';

import { formatRupees } from '../domain/money';
import { parseAmount } from '../domain/number';
import { monthlyIncomeAt, type Plan } from '../domain/rate';
import { colors } from '../theme';
import { Card } from '../ui/Card';
import { Field } from '../ui/Field';
import { Text } from '../ui/Text';

/** Answers the question before a yes: what does this offer mean for my month? */
export function OfferCard({ plan }: { plan: Plan }) {
  const [offer, setOffer] = useState('');
  const hourly = parseAmount(offer);
  const monthly = monthlyIncomeAt(plan, hourly);
  const missing = plan.income - monthly;
  return (
    <Card style={{ gap: 10 }}>
      <Text variant="heading">A client offers less?</Text>
      <Field label="Offer for one hour in rupees" placeholder="Offer for one hour, Rs" keyboardType="decimal-pad" value={offer} onChangeText={setOffer} />
      {hourly > 0 ? (
        <Text testID="offer-result">
          {monthly < 0 ? 'You would lose ' : 'You would keep '}
          <Text variant="strong">{formatRupees(Math.abs(monthly))}</Text> a month.{' '}
          <Text variant="strong" style={{ color: missing > 0 ? colors.bad : colors.good }}>
            {missing > 0 ? `That is ${formatRupees(missing)} below your goal.` : 'That reaches your goal.'}
          </Text>
        </Text>
      ) : (
        <Text variant="small">Type the offer to see what stays in your pocket.</Text>
      )}
    </Card>
  );
}
