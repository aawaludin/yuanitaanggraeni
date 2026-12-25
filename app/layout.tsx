import type { Metadata } from "next";
import { Plus_Jakarta_Sans, STIX_Two_Text, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { TEACHER_PROFILE } from "@/app/data/profile";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const stixTwoText = STIX_Two_Text({
  variable: "--font-math-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-code",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: `${TEACHER_PROFILE.name} — ${TEACHER_PROFILE.role}`,
  description: `${TEACHER_PROFILE.role}. ${TEACHER_PROFILE.tagline}`,
  openGraph: {
    title: `${TEACHER_PROFILE.name} — Portofolio & Tautan`,
    description: TEACHER_PROFILE.tagline,
    type: "profile",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      data-theme="light"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${stixTwoText.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
