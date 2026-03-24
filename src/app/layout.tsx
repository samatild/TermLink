import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: 'MATILDES Terminal // Guest Access',
  description: 'Personal terminal-style homepage. Navigate the wasteland.',
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="4" width="28" height="22" rx="3" fill="%230a0a0a" stroke="%2300ff41" stroke-width="1.5"/><rect x="5" y="7" width="22" height="16" rx="1" fill="%23001a00"/><text x="9" y="19" font-family="monospace" font-size="11" font-weight="bold" fill="%2300ff41">%3E_</text><rect x="12" y="27" width="8" height="2" rx="0.5" fill="%2300ff41" opacity="0.5"/></svg>',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=VT323&family=Share+Tech+Mono&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
