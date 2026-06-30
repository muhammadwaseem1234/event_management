import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import RootShell from '@/components/layout/RootShell';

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
        {/*
          RootShell is a Client Component that renders the sidebar persistently.
          It never remounts when navigating — this prevents the black screen flash.
          Each page's content is streamed into the {children} slot.
        */}
        <RootShell>{children}</RootShell>
      </body>
    </html>
  );
}
