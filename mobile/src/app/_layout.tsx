import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import Clock from 'lucide-react-native/icons/clock';
import Scale from 'lucide-react-native/icons/scale';
import FileText from 'lucide-react-native/icons/file-text';

import { brand } from '../brand';
import { DATABASE_NAME, prepareDatabase, TABLES } from '../data/database';
import { KitProvider } from '../kit/KitProvider';
import { WelcomeGate } from '../kit/screens/WelcomeGate';
import { DataProvider, useData } from '../store';

const PAGES = [
  { icon: Clock, title: 'Know your price', text: 'The lowest rate that pays for your life, your costs, tax and holidays.' },
  { icon: FileText, title: 'Price a project', text: 'Turn hours into a fixed price, send it, and see later whether it was worth it.' },
  { icon: Scale, title: 'Check every offer', text: 'See what is left each month before you say yes. Your numbers never leave the phone.' },
];

export default function RootLayout() {
  return (
    <KitProvider brand={brand}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={prepareDatabase}>
        <DataProvider>
          <Pages />
        </DataProvider>
      </SQLiteProvider>
    </KitProvider>
  );
}

function Pages() {
  const { data, change } = useData();
  // "Start" may only remove invented examples, never the data of someone who comes from version 1.
  return (
    <WelcomeGate pages={PAGES} tables={data.hasExamples ? TABLES : []} change={change}>
      <Stack screenOptions={{ headerShown: false }} />
    </WelcomeGate>
  );
}
