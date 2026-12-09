import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Lead Management Vault | Nanded City Township Pune',
  description: 'Authorized Channel Partner Internal Lead Administration Vault.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      'max-video-preview': -1,
      'max-image-preview': 'none',
      'max-snippet': -1,
    },
  },
};

export default function SovereignVaultLayout({ children }: { children: React.ReactNode }) {
  return children;
}
