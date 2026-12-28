import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Quote } from '../data/rateRepository';
import { formatRupees } from '../domain/money';
import { parseAmount } from '../domain/number';
import { projectPrice, toDollars, type Plan } from '../domain/rate';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Choice } from '../ui/Choice';
import { Field } from '../ui/Field';
import { Text } from '../ui/Text';

const EXTRA_TIME = [
  { value: 10, label: '+10%' },
  { value: 25, label: '+25%' },
  { value: 50, label: '+50%' },
];

type Props = {
  plan: Plan;
  hourly: number | null;
  quotes: Quote[];
  onAdd: (quote: Omit<Quote, 'id'>) => void;
  onSend: (quote: Quote, dollars: string | null) => void;
  onRemove: (quote: Quote) => void;
};

export function ProjectCard({ plan, hourly, quotes, onAdd, onSend, onRemove }: Props) {
  const [name, setName] = useState('');
  const [hoursText, setHoursText] = useState('');
  const [extra, setExtra] = useState(25);
  const [hint, setHint] = useState<string | null>(null);

  const hours = parseAmount(hoursText);
  const price = hourly ? projectPrice(hourly, hours, extra) : 0;

  function type(set: (text: string) => void) {
    return (text: string) => {
      set(text);
      setHint(null);
    };
  }

  function save() {
    if (!name.trim() || price <= 0) {
      setHint('Please write a name and the hours.');
      return;
    }
    onAdd({ name: name.trim(), hours, price });
    setName('');
    setHoursText('');
    setHint(null);
  }

  return (
    <Card style={{ gap: 10 }}>
      <Text variant="heading">Price a project</Text>
      <View style={styles.row}>
        <Field label="Project name" placeholder="Project" value={name} onChangeText={type(setName)} style={{ flex: 1 }} />
        <Field label="Hours you expect" placeholder="Hours" keyboardType="decimal-pad" value={hoursText} onChangeText={type(setHoursText)} style={{ width: 92 }} />
      </View>
      <Text variant="small">Extra time for changes and surprises</Text>
      <Choice label="Extra time" options={EXTRA_TIME} value={extra} onChange={setExtra} />
      <Text testID="project-price" variant="title">{formatRupees(price)}</Text>
      {hint ? <Text variant="small" accessibilityRole="alert">{hint}</Text> : null}
      <Button label="Save this quote" onPress={save} />
      {quotes.map((quote) => (
        <View key={quote.id} style={styles.quote}>
          <View style={{ flex: 1 }}>
            <Text variant="strong" numberOfLines={1}>{quote.name}</Text>
            <Text variant="small">{formatRupees(quote.price)}, {quote.hours} hours</Text>
          </View>
          <Button label="Send" kind="quiet" small accessibilityLabel={`Send quote ${quote.name}`} onPress={() => onSend(quote, toDollars(quote.price, plan.rupeesPerDollar))} />
          <Button label="×" kind="link" small accessibilityLabel={`Remove quote ${quote.name}`} onPress={() => onRemove(quote)} style={{ width: 28 }} />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  quote: { flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, borderTopColor: '#e4defb', paddingTop: 10 },
});
