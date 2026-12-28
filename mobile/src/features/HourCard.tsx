import { StyleSheet, View } from 'react-native';

import { formatRupees } from '../domain/money';
import { planYear, type Plan } from '../domain/rate';
import { Card } from '../ui/Card';
import { Text } from '../ui/Text';

const PARTS = [
  { key: 'income', label: 'For you', color: '#5a3fd6' },
  { key: 'expenses', label: 'Costs', color: '#ff7a59' },
  { key: 'tax', label: 'Tax', color: '#e0b400' },
] as const;

/** Shows where the money of one paid hour goes. */
export function HourCard({ plan, hourly }: { plan: Plan; hourly: number }) {
  const year = planYear(plan);
  if (year.revenue <= 0) return null;
  return (
    <Card style={{ gap: 12 }}>
      <Text variant="heading">Where one hour goes</Text>
      <View style={styles.bar}>
        {PARTS.map((part) => (
          <View key={part.key} style={{ flex: year[part.key] / year.revenue, backgroundColor: part.color }} />
        ))}
      </View>
      <View style={{ gap: 6 }}>
        {PARTS.map((part) => (
          <View key={part.key} style={styles.row}>
            <View style={[styles.dot, { backgroundColor: part.color }]} />
            <Text style={{ flex: 1 }}>{part.label}</Text>
            <Text variant="strong">{formatRupees((year[part.key] / year.revenue) * hourly)}</Text>
          </View>
        ))}
      </View>
      <Text variant="small">
        A client pays for about {Math.round(year.paidHours / 12)} hours a month. The rest goes into messages, offers, learning and holidays.
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', height: 22, borderRadius: 11, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 14, height: 14, borderRadius: 7 },
});
