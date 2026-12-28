import { TABLES } from '../data/database';
import { Screen } from '../kit/components/Screen';
import { AboutCard, AppearanceCard, DataCard } from '../kit/screens/SettingsParts';
import { useData } from '../store';

export function SettingsScreen() {
  const { change } = useData();
  return (
    <Screen title="Settings">
      <AppearanceCard />
      <DataCard tables={TABLES} change={change} />
      <AboutCard
        privacy="Your plan and your quotes are saved only on this phone. The app has no account, no advertising and no tracking. A price leaves the phone only when you send it in WhatsApp yourself."
        help={[
          { question: 'How is the rate worked out?', answer: 'A year must pay for the money you keep, the tax on it, and your costs. That sum is divided by the hours a client really pays for, and rounded up.' },
          { question: 'Why is my rate so high?', answer: 'Because nobody pays for messages, offers, learning and holidays. The hours that are paid must carry them all.' },
          { question: 'Does a saved price change with my plan?', answer: 'No. You promised it to somebody. You can change it yourself with the pencil.' },
          { question: 'Is the tax right?', answer: 'The app uses the one percentage you type. Real tax rules have steps and exceptions, so ask a tax adviser.' },
          { question: 'How do I move to a new phone?', answer: 'Save a backup here, send the file to the new phone, and restore it there.' },
        ]}
      />
    </Screen>
  );
}
