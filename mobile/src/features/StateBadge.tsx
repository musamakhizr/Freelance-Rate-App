import { STATE_NAMES, type QuoteState } from '../domain/quotes';
import { Badge } from '../kit/components/List';

const TONES = { open: 'info', agreed: 'good', declined: 'neutral' } as const;

export function StateBadge({ state }: { state: QuoteState }) {
  return <Badge label={STATE_NAMES[state]} tone={TONES[state]} />;
}
