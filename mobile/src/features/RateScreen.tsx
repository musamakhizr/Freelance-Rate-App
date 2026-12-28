import CircleDollarSign from 'lucide-react-native/icons/circle-dollar-sign';
import Clock from 'lucide-react-native/icons/clock';
import MessageCircle from 'lucide-react-native/icons/message-circle';
import Wallet from 'lucide-react-native/icons/wallet';
import { useState } from 'react';
import { View } from 'react-native';

import { savePlan } from '../data/rateRepository';
import { formatRupees } from '../domain/money';
import { rateMessage } from '../domain/quotes';
import { paidHoursPerYear, planYear, toDollars, type Plan } from '../domain/rate';
import { IconButton } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { DonutChart } from '../kit/components/Charts';
import { useToast } from '../kit/components/Feedback';
import { Divider, IconTile, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import type { LucideIcon } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { PLAN_PARTS, PlanForm, type PlanPart } from './PlanForm';
import { useMessage } from './useMessage';
import { useWork } from './useWork';

const ROWS: { part: PlanPart; icon: LucideIcon; describe: (plan: Plan) => string }[] = [
  { part: 'money', icon: Wallet, describe: (plan) => `Keep ${formatRupees(plan.income)} a month, ${formatRupees(plan.expenses)} costs, ${plan.tax}% tax` },
  { part: 'time', icon: Clock, describe: (plan) => `${plan.hoursPerWeek} hours a week, ${plan.billable}% of them paid, ${plan.weeksOff} weeks off` },
  { part: 'dollars', icon: CircleDollarSign, describe: (plan) => (plan.rupeesPerDollar ? `One dollar is Rs ${plan.rupeesPerDollar}` : 'Not shown') },
];

export function RateScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const send = useMessage();
  const { plan, hourly, change } = useWork();
  const [part, setPart] = useState<PlanPart | 'all' | null>(null);
  const dollars = plan && hourly ? toDollars(hourly, plan.rupeesPerDollar) : null;

  return (
    <>
      <Screen
        title="Freelance rate"
        subtitle={plan ? 'Your lowest price for one hour' : undefined}
        actions={hourly ? <IconButton icon={MessageCircle} label="Send my rate" on="hero" onPress={() => send(rateMessage(hourly, dollars))} /> : null}
        hero={
          plan ? (
            <View style={{ gap: space.xs, marginTop: space.xs }}>
              <Text testID="hourly" variant="huge" color={colors.onHero} adjustsFontSizeToFit numberOfLines={1} style={{ fontSize: 52, lineHeight: 60 }}>
                {hourly ? formatRupees(hourly) : 'No paid hours'}
              </Text>
              <Text testID="dollars" color={colors.onHeroMute}>
                {hourly ? `${dollars ? `About ${dollars}. ` : ''}A day of 8 hours is ${formatRupees(hourly * 8)}.` : 'Set your hours below.'}
              </Text>
            </View>
          ) : null
        }
      >
        {plan ? (
          <>
            {hourly ? <HourCard plan={plan} hourly={hourly} /> : null}
            <Card title="Your plan">
              {ROWS.map(({ part: name, icon, describe }, index) => (
                <View key={name} style={{ gap: space.m }}>
                  {index ? <Divider /> : null}
                  <ListRow
                    leading={<IconTile icon={icon} />}
                    title={PLAN_PARTS[name].title}
                    detail={describe(plan)}
                    arrow
                    accessibilityLabel={`Change ${PLAN_PARTS[name].title.toLowerCase()}: ${describe(plan)}`}
                    onPress={() => setPart(name)}
                  />
                </View>
              ))}
            </Card>
          </>
        ) : (
          <EmptyState
            icon={Clock}
            title="What is your hour worth?"
            text="Answer a few questions about your money and your time. It takes two minutes."
            action={{ label: 'Work out my rate', onPress: () => setPart('all') }}
          />
        )}
      </Screen>
      <PlanForm
        part={part}
        plan={plan}
        onClose={() => setPart(null)}
        onSave={async (next) => {
          if (await change((db) => savePlan(db, next))) toast({ text: 'Your plan is saved.' });
        }}
      />
    </>
  );
}

/** Shows where the money of one paid hour goes. */
function HourCard({ plan, hourly }: { plan: Plan; hourly: number }) {
  const year = planYear(plan);
  const share = (value: number) => (value / year.revenue) * hourly;
  return (
    <Card title="Where one hour goes">
      <DonutChart
        label="Parts of one hour"
        slices={[
          { label: 'For you', value: share(year.income) },
          { label: 'Costs', value: share(year.expenses) },
          { label: 'Tax', value: share(year.tax) },
        ]}
        format={formatRupees}
      />
      <Text variant="small" mute>
        {`Clients pay for about ${Math.round(paidHoursPerYear(plan) / 12)} hours a month. The rest goes into messages, offers, learning and holidays.`}
      </Text>
    </Card>
  );
}
