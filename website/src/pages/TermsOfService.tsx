import { LegalPage } from '../components/LegalPage';
import { termsOfService } from '../data/legal';

export function TermsOfService() {
  return <LegalPage document={termsOfService} related={{ label: 'Privacy Policy', to: '/privacy' }} />;
}
