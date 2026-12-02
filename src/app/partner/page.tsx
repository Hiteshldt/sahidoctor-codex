import type { Metadata } from 'next';
import PartnerApp from '@/components/partner/PartnerApp';

export const metadata: Metadata = {
  title: 'SahiDoctor for partners — doctors & clinics',
  robots: { index: false },
};

export default function PartnerPage() {
  return <PartnerApp />;
}
