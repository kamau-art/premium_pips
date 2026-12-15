import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNav } from "@/components/layout/site-nav";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${siteConfig.name}: Automated Scalping`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  keywords: ["Premium Pips", "scalping", "automated trading", "MT4", "MT5", "cTrader"],
  openGraph: { title: siteConfig.name, description: siteConfig.description, type: "website" },
  twitter: { card: "summary", title: siteConfig.name, description: siteConfig.description },
};

const themeBootstrap = `(function(){try{var t=localStorage.getItem('theme')==='dark'?'dark':'daylight';document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="daylight" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></head>
      <body className="min-h-full antialiased">
        <SiteNav />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
