import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CommitHabit — エンジニアの習慣を草で可視化する",
  description: "毎日の習慣をGitHubの草のように記録。Slackリマインダーで継続をサポート。",
  openGraph: {
    title: "CommitHabit",
    description: "エンジニアの習慣を草で可視化する",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="bg-gray-950 text-white">{children}</body>
    </html>
  );
}
