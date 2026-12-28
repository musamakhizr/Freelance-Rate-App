import { useRouter } from 'expo-router';
import FileText from 'lucide-react-native/icons/file-text';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { saveQuote } from '../data/rateRepository';
import { formatRupees } from '../domain/money';
import { quoteTotals, type QuoteState } from '../domain/quotes';
import { Card } from '../kit/components/Card';
import { Segments } from '../kit/components/Choices';
import { useToast } from '../kit/components/Feedback';
import { ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Plus, Search } from '../kit/icons';
import { dayTitle } from '../kit/logic/calendar';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';
import { useToday } from '../kit/useToday';
import { QuoteForm } from './QuoteForm';
import { StateBadge } from './StateBadge';
import { useWork } from './useWork';

const FILTERS: { value: QuoteState | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'agreed', label: 'Agreed' },
  { value: 'declined', label: 'Declined' },
];

export function ProjectsScreen() {
  const router = useRouter();
  const toast = useToast();
  const today = useToday();
  const { quotes, hourly, change } = useWork();
  const [filter, setFilter] = useState<QuoteState | 'all'>('all');
  const [adding, setAdding] = useState(false);
  const totals = quoteTotals(quotes);

  const first = hourly
    ? { icon: FileText, title: 'No projects yet', text: 'Type the hours you expect, and get a fixed price with time for changes.', action: { label: 'New quote', onPress: () => setAdding(true) } }
    : { icon: FileText, title: 'First your rate', text: 'A project price needs the rate for one hour. Make your plan first.', action: { label: 'Go to my rate', onPress: () => router.navigate('/') } };

  return (
    <>
      <Screen
        title="Projects"
        hero={
          quotes.length ? (
            <View style={styles.totals}>
              <Total testID="open-sum" label="Waiting for a yes" amount={totals.open} />
              <Total testID="agreed-sum" label="Agreed" amount={totals.agreed} />
            </View>
          ) : null
        }
        fab={quotes.length && hourly ? { label: 'New quote', icon: Plus, onPress: () => setAdding(true) } : undefined}
        list={{
          data: quotes.filter((quote) => filter === 'all' || quote.state === filter),
          keyOf: (quote) => String(quote.id),
          renderItem: ({ item: quote }) => (
            <Card testID="quote" accessibilityLabel={`Open the project ${quote.name}`} onPress={() => router.push(`/project/${quote.id}`)}>
              <ListRow
                title={quote.name}
                detail={[quote.client, quote.madeOn ? dayTitle(quote.madeOn) : `${quote.hours} hours`].filter(Boolean).join(', ')}
                value={formatRupees(quote.price)}
                below={<StateBadge state={quote.state} />}
              />
            </Card>
          ),
          empty: quotes.length ? <EmptyState icon={Search} title="Nothing here" text="No project has this state." /> : <EmptyState {...first} />,
        }}
      >
        {quotes.length ? <Segments label="Show" options={FILTERS} value={filter} onChange={setFilter} /> : null}
      </Screen>
      <QuoteForm
        open={adding}
        hourly={hourly}
        onClose={() => setAdding(false)}
        onSave={async (draft) => {
          setAdding(false);
          if (await change((db) => saveQuote(db, { ...draft, id: null, state: 'open', realHours: null, madeOn: today }))) toast({ text: `${draft.name} is saved.` });
        }}
      />
    </>
  );
}

function Total({ label, amount, testID }: { label: string; amount: number; testID: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.total, { backgroundColor: colors.heroSoft }]}>
      <Text variant="small" color={colors.onHeroMute}>{label}</Text>
      <Text testID={testID} variant="title" color={colors.onHero} adjustsFontSizeToFit numberOfLines={1} style={{ fontSize: 23 }}>{formatRupees(amount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  totals: { flexDirection: 'row', gap: space.s, marginTop: space.s },
  total: { flex: 1, borderRadius: radius.l, padding: space.m, gap: space.xs },
});
