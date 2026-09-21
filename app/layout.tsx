import type { Metadata } from "next";
import { Michroma, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const michroma = Michroma({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "The Beaver Den",
  description:
    "Homeschooling, family life, useful finds, and things worth sharing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${michroma.variable} ${jakarta.variable} font-display antialiased`}
      >
        {children}
      </body>
    </html>
  );
}