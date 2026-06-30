import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import RootShell from '@/components/layout/RootShell';
import { UserProvider } from '@/components/providers/UserContext';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Plain — Project Manager',
  description: 'A beautiful, minimal project management tool for modern teams.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        {/* Inline theme script to avoid flash of wrong theme */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var theme = localStorage.getItem('theme') || 'dark';
                document.documentElement.setAttribute('data-theme', theme);
              })();
            `,
          }}
        />
      </head>
      <body>
        <UserProvider>
          <RootShell>{children}</RootShell>
        </UserProvider>
      </body>
    </html>
  );
}
