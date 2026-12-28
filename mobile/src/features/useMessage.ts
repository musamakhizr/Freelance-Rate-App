import { useToast } from '../kit/components/Feedback';
import { openWhatsApp } from '../whatsapp';

export function useMessage() {
  const toast = useToast();
  return (text: string) => void openWhatsApp(text).catch(() => toast({ tone: 'bad', text: 'WhatsApp could not be opened.' }));
}
