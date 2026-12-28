import { useState } from 'react';
import { View } from 'react-native';

import { formatRupees } from '../domain/money';
import { parseAmount } from '../domain/number';
import { FIRST_PLAN, hourlyRate, limit, type Plan } from '../domain/rate';
import { Button } from '../kit/components/Button';
import { Field } from '../kit/components/Field';
import { Sheet } from '../kit/components/Sheet';
import { Text } from '../kit/components/Text';
import { space } from '../kit/theme/tokens';

export type PlanPart = 'money' | 'time' | 'dollars';

type PlanField = { key: keyof Plan; label: string; hint: string; prefix?: string; suffix?: string };

export const PLAN_PARTS: Record<PlanPart, { title: string; fields: PlanField[] }> = {
  money: {
    title: 'Your money',
    fields: [
      { key: 'income', label: 'Money to keep each month', hint: 'What you want to have after tax and costs.', prefix: 'Rs' },
      { key: 'expenses', label: 'Work costs each month', hint: 'Laptop, internet, software, an office.', prefix: 'Rs' },
      { key: 'tax', label: 'Tax on profit', hint: 'It depends on where you live and who pays you. Ask a tax adviser.', suffix: '%' },
    ],
  },
  time: {
    title: 'Your time',
    fields: [
      { key: 'hoursPerWeek', label: 'Work hours in a week', hint: 'Everything: also messages, offers and learning.', suffix: 'hours' },
      { key: 'billable', label: 'Hours a client pays for', hint: 'For many freelancers it is 50 to 70 percent.', suffix: '%' },
      { key: 'weeksOff', label: 'Weeks off in a year', hint: 'Holidays, Eid, and days when you are ill.', suffix: 'weeks' },
    ],
  },
  dollars: {
    title: 'Dollars',
    fields: [{ key: 'rupeesPerDollar', label: 'One dollar is', hint: 'Look it up now and then. Zero hides the dollars.', prefix: 'Rs' }],
  },
};

type Props = {
  /** Which part is changed. "all" is for the first time. */
  part: PlanPart | 'all' | null;
  plan: Plan | null;
  onClose: () => void;
  onSave: (plan: Plan) => void;
};

export function PlanForm({ part, plan, onClose, onSave }: Props) {
  const [changes, setChanges] = useState<Partial<Plan>>({});
  const [tried, setTried] = useState(false);
  const draft: Plan = { ...(plan ?? FIRST_PLAN), ...changes };
  const hourly = hourlyRate(draft);
  const parts = part === 'all' ? Object.values(PLAN_PARTS) : part ? [PLAN_PARTS[part]] : [];
  const problem = draft.income > 0 ? null : 'Please write how much you want to keep.';

  function close() {
    setChanges({});
    setTried(false);
    onClose();
  }

  return (
    <Sheet
      open={part !== null}
      title={part === 'all' ? 'Your plan' : (parts[0]?.title ?? '')}
      onClose={close}
      footer={
        <View style={{ gap: space.m }}>
          <Text testID="plan-rate" accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>
            {hourly === null ? 'No paid hours, so there is no rate' : `That makes ${formatRupees(hourly)} for one hour`}
          </Text>
          <Button
            label="Save the plan"
            onPress={() => {
              if (problem) return setTried(true);
              onSave(draft);
              close();
            }}
          />
        </View>
      }
    >
      {parts.map(({ title, fields }) => (
        <View key={title} style={{ gap: space.l }}>
          {part === 'all' ? <Text variant="strong" accessibilityRole="header">{title}</Text> : null}
          {fields.map(({ key, ...field }) => (
            <PlanNumber
              key={key}
              {...field}
              value={draft[key]}
              error={tried && key === 'income' ? problem : null}
              read={(text) => limit(key, parseAmount(text))}
              onChange={(value) => setChanges({ ...changes, [key]: value })}
            />
          ))}
        </View>
      ))}
    </Sheet>
  );
}

type NumberProps = Omit<PlanField, 'key'> & { value: number; error: string | null; read: (text: string) => number; onChange: (value: number) => void };

function PlanNumber({ value, read, onChange, ...rest }: NumberProps) {
  // Keeps the text while typing, so "2." can become "2.5". Leaving the field shows what is used.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <Field
      {...rest}
      keyboardType="decimal-pad"
      placeholder="0"
      value={draft ?? (value ? String(value) : '')}
      onChangeText={(text) => {
        setDraft(text);
        onChange(read(text));
      }}
      onBlur={() => setDraft(null)}
    />
  );
}
