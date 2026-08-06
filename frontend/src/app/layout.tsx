import type { Metadata } from "next";
import { Outfit, DM_Sans } from "next/font/google";
import "./globals.css";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { NotificationContainer } from "@/components/ui/notifications";

const fontDisplay = Outfit({ 
  subsets: ["latin"],
  variable: "--font-display",
});

const fontSans = DM_Sans({ 
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "CMS-CLOUD SAAS",
  description: "Cloud Content Management System & SaaS Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${fontDisplay.variable} ${fontSans.variable} font-sans antialiased`}>
        <ErrorBoundary>
          {children}
          <NotificationContainer />
        </ErrorBoundary>
      </body>
    </html>
  );
}

