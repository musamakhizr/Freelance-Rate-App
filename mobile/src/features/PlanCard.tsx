import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { parseAmount } from '../domain/number';
import { limit, type Plan } from '../domain/rate';
import { Card } from '../ui/Card';
import { Field } from '../ui/Field';
import { Text } from '../ui/Text';

const FIELDS: { key: keyof Plan; label: string; unit: string }[] = [
  { key: 'income', label: 'Money to keep each month', unit: 'Rs' },
  { key: 'expenses', label: 'Work costs each month', unit: 'Rs' },
  { key: 'tax', label: 'Tax on profit', unit: '%' },
  { key: 'weeksOff', label: 'Weeks off in a year', unit: '' },
  { key: 'hoursPerWeek', label: 'Work hours in a week', unit: '' },
  { key: 'billable', label: 'Hours a client pays for', unit: '%' },
  { key: 'rupeesPerDollar', label: 'One dollar is', unit: 'Rs' },
];

export function PlanCard({ plan, onChange }: { plan: Plan; onChange: (plan: Plan) => void }) {
  return (
    <Card style={{ gap: 10 }}>
      <Text variant="heading">Your plan</Text>
      {FIELDS.map((field) => (
        <NumberRow
          key={field.key}
          label={field.label}
          unit={field.unit}
          value={plan[field.key]}
          read={(text) => limit(field.key, parseAmount(text))}
          onChange={(value) => onChange({ ...plan, [field.key]: value })}
        />
      ))}
      <Text variant="small">Tax depends on where you live and who pays you. Ask a tax adviser for your percent.</Text>
    </Card>
  );
}

type RowProps = { label: string; unit: string; value: number; read: (text: string) => number; onChange: (value: number) => void };

function NumberRow({ label, unit, value, read, onChange }: RowProps) {
  // Keeps the text while typing, so "2." can become "2.5". Leaving the field shows what is used.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <View style={styles.row}>
      <Text style={{ flex: 1 }}>{label}</Text>
      <Field
        label={label}
        keyboardType="decimal-pad"
        value={draft ?? String(value)}
        onChangeText={(text) => {
          setDraft(text);
          onChange(read(text));
        }}
        onBlur={() => setDraft(null)}
        style={styles.input}
      />
      <Text variant="small" style={{ width: 20 }}>{unit}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { width: 112, textAlign: 'right' },
});
