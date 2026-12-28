import { useLocalSearchParams, useRouter } from 'expo-router';
import FileText from 'lucide-react-native/icons/file-text';
import MessageCircle from 'lucide-react-native/icons/message-circle';
import Pencil from 'lucide-react-native/icons/pencil';
import { useState } from 'react';
import { View } from 'react-native';

import * as repository from '../data/rateRepository';
import { formatRupees } from '../domain/money';
import { parseAmount } from '../domain/number';
import { quoteMessage, realRate, STATE_NAMES, type Quote, type QuoteState } from '../domain/quotes';
import { toDollars } from '../domain/rate';
import { Button, IconButton } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { Segments } from '../kit/components/Choices';
import { useToast } from '../kit/components/Feedback';
import { Field } from '../kit/components/Field';
import { Badge, Divider, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { Sheet } from '../kit/components/Sheet';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Trash } from '../kit/icons';
import { dayTitle } from '../kit/logic/calendar';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { QuoteForm } from './QuoteForm';
import { useMessage } from './useMessage';
import { useWork } from './useWork';

const STATES = (Object.keys(STATE_NAMES) as QuoteState[]).map((value) => ({ value, label: STATE_NAMES[value] }));

export function ProjectScreen() {
  const router = useRouter();
  const toast = useToast();
  const send = useMessage();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { plan, quotes, hourly, change } = useWork();
  const [sheet, setSheet] = useState<'edit' | 'hours' | null>(null);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/projects'));

  const quote = quotes.find((item) => String(item.id) === id);
  if (!quote) {
    return (
      <Screen title="Project" onBack={back}>
        <EmptyState icon={FileText} title="This project is gone" text="It was removed, or the link is old." action={{ label: 'All projects', onPress: back }} />
      </Screen>
    );
  }
  const dollars = plan ? toDollars(quote.price, plan.rupeesPerDollar) : null;
  const save = (part: Partial<Quote>) => change((db) => repository.saveQuote(db, { ...quote, ...part }));

  async function remove(gone: Quote) {
    back();
    if (!(await change((db) => repository.removeQuote(db, gone.id)))) return;
    toast({ text: `${gone.name} is removed.`, action: { label: 'Undo', onPress: () => void change((db) => repository.saveQuote(db, gone)) } });
  }

  return (
    <>
      <Screen
        title={quote.name}
        subtitle={[quote.client, quote.madeOn ? dayTitle(quote.madeOn) : ''].filter(Boolean).join(', ') || undefined}
        onBack={back}
        actions={
          <>
            <IconButton icon={Pencil} label="Change the quote" on="hero" onPress={() => setSheet('edit')} />
            <IconButton icon={Trash} label="Remove this project" on="hero" onPress={() => remove(quote)} />
          </>
        }
        hero={
          <View style={{ marginTop: space.s }}>
            <Text testID="price" variant="huge" color={colors.onHero} adjustsFontSizeToFit numberOfLines={1}>{formatRupees(quote.price)}</Text>
            {dollars ? <Text color={colors.onHeroMute}>{`About ${dollars}`}</Text> : null}
          </View>
        }
      >
        <Segments label="State of the quote" options={STATES} value={quote.state} onChange={(state) => void save({ state })} />
        {quote.state === 'open' ? <Button label="Send the quote" icon={MessageCircle} onPress={() => send(quoteMessage(quote, dollars))} /> : null}

        <Card title="How it was planned">
          <ListRow title="Hours" detail="Without the extra time for changes" value={String(quote.hours)} />
          <Divider />
          <ListRow title="Price for one hour" detail={hourly ? `Your lowest rate is ${formatRupees(hourly)}` : undefined} value={formatRupees(quote.price / quote.hours)} />
        </Card>

        {quote.state === 'agreed' ? (
          <Card title="How it went">
            {quote.realHours ? <RealHours price={quote.price} realHours={quote.realHours} hourly={hourly} /> : <Text mute>Write down the hours it really took. Then you see what one hour brought, and plan the next one better.</Text>}
            <Button kind="quiet" label={quote.realHours ? 'Change the real hours' : 'Write down the real hours'} onPress={() => setSheet('hours')} />
          </Card>
        ) : null}
      </Screen>

      <QuoteForm
        open={sheet === 'edit'}
        hourly={hourly}
        quote={quote}
        onClose={() => setSheet(null)}
        onSave={async (draft) => {
          setSheet(null);
          if (await save(draft)) toast({ text: 'The quote is changed.' });
        }}
      />
      <HoursForm
        open={sheet === 'hours'}
        start={quote.realHours}
        onClose={() => setSheet(null)}
        onSave={(realHours) => {
          setSheet(null);
          void save({ realHours });
        }}
      />
    </>
  );
}

function RealHours({ price, realHours, hourly }: { price: number; realHours: number; hourly: number | null }) {
  const real = realRate(price, realHours);
  const missing = hourly ? hourly - real : 0;
  return (
    <View testID="real-rate" style={{ gap: space.xs }}>
      <Text variant="title">{`${formatRupees(real)} an hour`}</Text>
      <Text mute>{`${realHours} hours of work`}</Text>
      {hourly ? <Badge label={missing > 0 ? `${formatRupees(missing)} below your lowest rate` : 'It was worth it'} tone={missing > 0 ? 'warn' : 'good'} /> : null}
    </View>
  );
}

function HoursForm({ open, start, onClose, onSave }: { open: boolean; start: number | null; onClose: () => void; onSave: (hours: number) => void }) {
  const [text, setText] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const hours = parseAmount(text ?? String(start ?? ''));

  function reset() {
    setText(null);
    setTried(false);
  }

  return (
    <Sheet
      open={open}
      title="Real hours"
      onClose={() => {
        reset();
        onClose();
      }}
      footer={
        <Button
          label="Save the hours"
          onPress={() => {
            if (!hours) return setTried(true);
            onSave(hours);
            reset();
          }}
        />
      }
    >
      <Field label="Hours it really took" placeholder="0" keyboardType="decimal-pad" hint="With all changes, calls and messages." value={text ?? String(start ?? '')} onChangeText={setText} error={tried && !hours ? 'Please write the hours.' : null} />
    </Sheet>
  );
}
