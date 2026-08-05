import type { Metadata } from 'next';
import { getConfig } from '@/lib/config-store';
import { AdminEditor } from './AdminEditor';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Painel',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const config = await getConfig();
  return <AdminEditor initialConfig={config} />;
}
