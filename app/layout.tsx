import type { Metadata } from "next";
import { Michroma, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Footer from "@/components/site/footer";

const michroma = Michroma({
  variable: "--font-michroma",
  subsets: ["latin"],
  weight: "400",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "The Beaver Den",
  description: "Homeschooling, family life, useful finds, and things worth sharing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${michroma.variable} ${jakarta.variable} font-sans antialiased`}>
        {children}
        <Footer />
      </body>
    </html>
  );
}