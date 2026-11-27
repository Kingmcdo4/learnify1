import './globals.css';
import { Inter } from 'next/font/google';
import type { Metadata, Viewport } from 'next';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const site = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: 'Learnify', template: '%s · Learnify' },
  description: 'Turn your notes into a calm, focused learning feed.',
  openGraph: { title: 'Learnify', description: 'Turn your notes into a calm, focused learning feed.', siteName: 'Learnify', type: 'website' },
  appleWebApp: { capable: true, title: 'Learnify', statusBarStyle: 'default' },
};
export const viewport: Viewport = { themeColor: '#001258', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
