import Clock from 'lucide-react-native/icons/clock';
import FileText from 'lucide-react-native/icons/file-text';
import Scale from 'lucide-react-native/icons/scale';

import { AppTabs } from '../../kit/components/AppTabs';
import { Settings } from '../../kit/icons';

export default function TabsLayout() {
  return (
    <AppTabs
      tabs={[
        { name: 'index', href: '/', label: 'My rate', icon: Clock },
        { name: 'projects', href: '/projects', label: 'Projects', icon: FileText },
        { name: 'compare', href: '/compare', label: 'Compare', icon: Scale },
        { name: 'settings', href: '/settings', label: 'Settings', icon: Settings },
      ]}
    />
  );
}
