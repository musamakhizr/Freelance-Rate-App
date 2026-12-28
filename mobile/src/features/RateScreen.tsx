import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import * as repository from '../data/rateRepository';
import type { Quote } from '../data/rateRepository';
import { useWriteQueue } from '../data/useWriteQueue';
import { formatRupees } from '../domain/money';
import { hourlyRate, quoteMessage, toDollars, type Plan } from '../domain/rate';
import { colors } from '../theme';
import { Screen } from '../ui/Screen';
import { Text } from '../ui/Text';
import { UndoBar } from '../ui/UndoBar';
import { openWhatsApp } from '../whatsapp';
import { HourCard } from './HourCard';
import { OfferCard } from './OfferCard';
import { PlanCard } from './PlanCard';
import { ProjectCard } from './ProjectCard';

export function RateScreen() {
  const db = useSQLiteContext();
  const { enqueue, problem } = useWriteQueue();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [removed, setRemoved] = useState<Quote | null>(null);
  const [messageProblem, setMessageProblem] = useState<string | null>(null);

  useEffect(() => {
    enqueue(async () => {
      setQuotes(await repository.listQuotes(db));
      setPlan(await repository.loadPlan(db));
    });
  }, [db, enqueue]);

  if (!plan) return <Screen problem={problem}>{null}</Screen>;

  function changePlan(next: Plan) {
    setPlan(next);
    enqueue(() => repository.savePlan(db, next));
  }

  function changeQuotes(work: () => Promise<void>) {
    enqueue(async () => {
      await work();
      setQuotes(await repository.listQuotes(db));
    });
  }

  function send(quote: Quote, dollars: string | null) {
    setMessageProblem(null);
    openWhatsApp(quoteMessage(quote, dollars)).catch(() => setMessageProblem('WhatsApp could not be opened.'));
  }

  const hourly = hourlyRate(plan);
  const dollars = hourly === null ? null : toDollars(hourly, plan.rupeesPerDollar);

  return (
    <Screen
      problem={problem ?? messageProblem}
      footer={
        removed ? (
          <UndoBar
            key={removed.id}
            message={`${removed.name} is removed.`}
            onUndo={() => {
              changeQuotes(() => repository.restoreQuote(db, removed));
              setRemoved(null);
            }}
            onExpire={() => setRemoved(null)}
          />
        ) : null
      }
    >
      <Text variant="title" accessibilityRole="header" style={{ color: colors.onBackground }}>Freelance rate</Text>
      <View>
        <Text variant="small" style={{ color: colors.muteOnBackground }}>Ask at least this much for one hour</Text>
        <Text testID="hourly" variant="huge" adjustsFontSizeToFit numberOfLines={1} style={{ color: colors.onBackground }}>
          {hourly === null ? 'No paid hours' : formatRupees(hourly)}
        </Text>
        <Text testID="dollars" variant="small" style={{ color: colors.muteOnBackground }}>
          {hourly === null ? 'Set your hours below.' : `${dollars ? `About ${dollars}. ` : ''}A day of 8 hours is ${formatRupees(hourly * 8)}.`}
        </Text>
      </View>
      {hourly === null ? null : <HourCard plan={plan} hourly={hourly} />}
      <PlanCard plan={plan} onChange={changePlan} />
      <OfferCard plan={plan} />
      <ProjectCard
        plan={plan}
        hourly={hourly}
        quotes={quotes}
        onAdd={(quote) => changeQuotes(() => repository.addQuote(db, quote))}
        onSend={send}
        onRemove={(quote) => {
          changeQuotes(() => repository.removeQuote(db, quote.id));
          setRemoved(quote);
        }}
      />
    </Screen>
  );
}
