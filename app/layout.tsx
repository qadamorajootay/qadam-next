import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const unbounded = localFont({ src: './fonts/unbounded.woff2', weight: '200 900', variable: '--font-head' });
const dmSans = localFont({ src: './fonts/dm-sans.woff2', weight: '100 1000', variable: '--font-body' });
const nastaliq = localFont({ src: './fonts/nastaliq-qadam.woff2', variable: '--font-urdu', preload: false, adjustFontFallback: false });

export const metadata: Metadata = {
  title: 'Qadam thrifted shoes',
  description: 'Hand-picked thrifted shoes, checked, cleaned and ready for their next journey. Follow @qadamjootay and DM to reserve your pair.',
};
export const viewport: Viewport = { themeColor: '#17402F' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${unbounded.variable} ${dmSans.variable} ${nastaliq.variable}`}>
      {/* Browser extensions add attributes to body; that is not a page error */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
