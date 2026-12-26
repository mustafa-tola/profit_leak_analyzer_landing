import { LegalPage } from '../components/LegalPage';

export function TermsOfService() {
  return <LegalPage documentKey="terms" relatedKey="footer.privacyPolicy" relatedTo="/privacy" />;
}
