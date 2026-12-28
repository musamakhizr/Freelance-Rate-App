import { useRouter } from 'expo-router';
import Scale from 'lucide-react-native/icons/scale';
import { useState } from 'react';

import { Segments } from '../kit/components/Choices';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { OfferCheck } from './OfferCheck';
import { PlanCheck } from './PlanCheck';
import { useWork } from './useWork';

const KINDS = [
  { value: 'offer', label: 'An offer' },
  { value: 'plan', label: 'Another plan' },
] as const;

export function CompareScreen() {
  const router = useRouter();
  const { plan, hourly } = useWork();
  const [kind, setKind] = useState<'offer' | 'plan'>('offer');
  return (
    <Screen title="Compare" subtitle="Try something. Your plan stays as it is.">
      {plan && hourly ? (
        <>
          <Segments label="What to compare" options={[...KINDS]} value={kind} onChange={setKind} />
          {kind === 'offer' ? <OfferCheck plan={plan} hourly={hourly} /> : <PlanCheck key={JSON.stringify(plan)} plan={plan} hourly={hourly} />}
        </>
      ) : (
        <EmptyState icon={Scale} title="First your rate" text="An offer is compared with your plan. Make it first." action={{ label: 'Go to my rate', onPress: () => router.navigate('/') }} />
      )}
    </Screen>
  );
}
