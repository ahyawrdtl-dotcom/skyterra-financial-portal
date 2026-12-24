import type { Metadata } from "next";
import { PreferencesProvider } from "@/components/preferences-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "TerraFlow — PT SkyTerra Nusantara",
  description: "Sistem Informasi Financial Report & Management Arus Kas - PT SkyTerra Nusantara",
};

const themeInitScript = `
  try {
    if (localStorage.getItem('skyterra_theme') === 'dark') {
      document.documentElement.classList.add('dark');
    }
    var l = localStorage.getItem('skyterra_lang');
    if (l === 'en' || l === 'id') document.documentElement.lang = l;
  } catch (e) {}
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
