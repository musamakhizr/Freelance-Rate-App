import { useState } from 'react';
import { View } from 'react-native';

import { formatRupees } from '../domain/money';
import { parseAmount } from '../domain/number';
import type { Quote } from '../domain/quotes';
import { projectPrice } from '../domain/rate';
import { Button } from '../kit/components/Button';
import { Segments } from '../kit/components/Choices';
import { Field } from '../kit/components/Field';
import { Sheet } from '../kit/components/Sheet';
import { Text } from '../kit/components/Text';
import { space } from '../kit/theme/tokens';

const EXTRA_TIME = [
  { value: 10, label: '+10%' },
  { value: 25, label: '+25%' },
  { value: 50, label: '+50%' },
];

type Draft = Pick<Quote, 'name' | 'client' | 'hours' | 'price'>;

type Props = {
  open: boolean;
  hourly: number | null;
  /** The quote to change. Without it the form is for a new one, and the price comes from the rate. */
  quote?: Quote;
  onClose: () => void;
  onSave: (draft: Draft) => void;
};

export function QuoteForm({ open, ...rest }: Props) {
  // The form is made new each time it opens, so nothing is left from last time.
  const [opened, setOpened] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setOpened(opened + 1);
  }
  return <Form key={opened} open={open} {...rest} />;
}

function Form({ open, hourly, quote, onClose, onSave }: Props) {
  const [name, setName] = useState(quote?.name ?? '');
  const [client, setClient] = useState(quote?.client ?? '');
  const [hoursText, setHoursText] = useState(quote ? String(quote.hours) : '');
  const [priceText, setPriceText] = useState(quote ? String(quote.price) : '');
  const [extra, setExtra] = useState(25);
  const [tried, setTried] = useState(false);

  const hours = parseAmount(hoursText);
  const fromRate = hourly ? projectPrice(hourly, hours, extra) : 0;
  // A saved price was promised to somebody, so only the person changes it.
  const price = quote ? Math.round(parseAmount(priceText)) : fromRate;
  const problems = {
    name: name.trim() ? null : 'Please write a name.',
    hours: hours > 0 ? null : 'Please write the hours.',
    price: quote && price < 1 ? 'Please write the price.' : null,
  };

  function save() {
    if (problems.name || problems.hours || problems.price) return setTried(true);
    onSave({ name: name.trim(), client: client.trim(), hours, price });
  }

  return (
    <Sheet
      open={open}
      title={quote ? 'Change the quote' : 'New quote'}
      onClose={onClose}
      footer={
        <View style={{ gap: space.m }}>
          {quote ? null : (
            <View style={{ alignItems: 'center' }}>
              <Text testID="project-price" variant="title">{formatRupees(price)}</Text>
              <Text variant="small" mute>{`${hours || 0} hours at ${formatRupees(hourly ?? 0)}, plus ${extra}%`}</Text>
            </View>
          )}
          <Button label="Save this quote" onPress={save} />
        </View>
      }
    >
      <Field label="Project name" placeholder="Bakery website" autoCapitalize="sentences" value={name} onChangeText={setName} error={tried ? problems.name : null} />
      <Field label="Client (optional)" placeholder="Name" autoCapitalize="words" value={client} onChangeText={setClient} />
      <Field label="Hours you expect" placeholder="0" keyboardType="decimal-pad" value={hoursText} onChangeText={setHoursText} error={tried ? problems.hours : null} />
      {quote ? (
        <Field
          label="Price"
          prefix="Rs"
          keyboardType="number-pad"
          value={priceText}
          onChangeText={setPriceText}
          error={tried ? problems.price : null}
          hint={fromRate ? `With your rate of today and ${extra}% extra it would be ${formatRupees(fromRate)}.` : undefined}
        />
      ) : (
        <View style={{ gap: space.s }}>
          <Text variant="small" mute>Extra time for changes and surprises</Text>
          <Segments label="Extra time" options={EXTRA_TIME} value={extra} onChange={setExtra} />
        </View>
      )}
    </Sheet>
  );
}
