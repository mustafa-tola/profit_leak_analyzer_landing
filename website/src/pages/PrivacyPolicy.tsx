import { LegalPage } from '../components/LegalPage';
import { privacyPolicy } from '../data/legal';

export function PrivacyPolicy() {
  return <LegalPage document={privacyPolicy} related={{ label: 'Terms of Service', to: '/terms' }} />;
}
