import type { Metadata, Viewport } from "next";
import "@fontsource/dm-serif-display/400.css";
import "@fontsource/dm-serif-display/400-italic.css";
import "@fontsource-variable/inter";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: { default: "Wren — every phase of you, supported", template: "%s · Wren" },
  description: "A thoughtful companion for your health, hormones and wellbeing — through every chapter of life.",
  robots: { index: false }, // prototype
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf7f2" },
    { media: "(prefers-color-scheme: dark)", color: "#141a18" },
  ],
};

// Applies the saved (non-sensitive) appearance before first paint to avoid a theme flash.
const themeScript = `(() => { try {
  var a = JSON.parse(localStorage.getItem('wren.appearance') || '{}');
  var d = document.documentElement;
  var t = a.theme || 'system';
  if (t === 'system') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  d.setAttribute('data-theme', t);
  if (a.textSize) d.setAttribute('data-text-size', a.textSize);
  if (a.reduceMotion) d.setAttribute('data-reduce-motion', 'on');
  if (a.contrast) d.setAttribute('data-contrast', a.contrast);
} catch (e) {} })();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
