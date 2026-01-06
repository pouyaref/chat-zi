import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";

const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "chat zi | تماس تصویری رندم",
  description: "chat zi - تماس تصویری رندم با افراد جدید از سراسر جهان",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#6366f1" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body
        className={`${vazirmatn.variable} font-sans antialiased`}
      >
        <div className="min-h-screen bg-gradient-to-b from-blue-500 via-blue-700 to-blue-900">
          <div className="max-w-md mx-auto min-h-screen bg-white shadow-2xl relative overflow-x-hidden">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
