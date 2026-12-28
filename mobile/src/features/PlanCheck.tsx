import { useState } from 'react';

import { savePlan } from '../data/rateRepository';
import { formatRupees } from '../domain/money';
import { hourlyRate, LIMITS, type Plan } from '../domain/rate';
import { Button } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { NumberStepper } from '../kit/components/Choices';
import { useToast } from '../kit/components/Feedback';
import { Badge } from '../kit/components/List';
import { Text } from '../kit/components/Text';
import { useData } from '../store';

type Step = { key: 'income' | 'weeksOff' | 'hoursPerWeek' | 'billable'; label: string; step: number; format: (value: number) => string };

const STEPS: Step[] = [
  { key: 'income', label: 'Income', step: 10_000, format: formatRupees },
  { key: 'weeksOff', label: 'Weeks off', step: 1, format: String },
  { key: 'hoursPerWeek', label: 'Hours a week', step: 1, format: String },
  { key: 'billable', label: 'Paid hours', step: 5, format: (value) => `${value}%` },
];

/** "What if I take two more weeks off?" The real plan changes only with the button. */
export function PlanCheck({ plan, hourly }: { plan: Plan; hourly: number }) {
  const { change } = useData();
  const toast = useToast();
  const [other, setOther] = useState(plan);
  const rate = hourlyRate(other);
  const changed = STEPS.some(({ key }) => other[key] !== plan[key]);
  const more = (rate ?? 0) - hourly;

  return (
    <>
      <Card title="What if?">
        {STEPS.map(({ key, label, step, format }) => (
          <NumberStepper
            key={key}
            label={label}
            value={other[key] / step}
            max={LIMITS[key] / step}
            format={(value) => format(Math.round(value * step * 100) / 100)}
            onChange={(value) => setOther({ ...other, [key]: value * step })}
          />
        ))}
      </Card>
      <Card testID="plan-result">
        <Text variant="small" mute>Then you must ask for</Text>
        <Text variant="title">{rate === null ? 'No paid hours' : `${formatRupees(rate)} an hour`}</Text>
        {rate !== null && changed ? <Badge label={more === 0 ? 'The same as now' : `${formatRupees(Math.abs(more))} ${more > 0 ? 'more' : 'less'} than now`} tone={more > 0 ? 'warn' : 'good'} /> : null}
        {changed && rate !== null ? (
          <>
            <Button
              label="Use this plan"
              onPress={async () => {
                if (await change((db) => savePlan(db, other))) toast({ text: 'Your plan is changed.', action: { label: 'Undo', onPress: () => void change((db) => savePlan(db, plan)) } });
              }}
            />
            <Button kind="quiet" label="Back to my plan" onPress={() => setOther(plan)} />
          </>
        ) : (
          <Text variant="small" mute>This is your plan of today. Change a number above.</Text>
        )}
      </Card>
    </>
  );
}
