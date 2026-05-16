import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../styles/globals.css";
import { ThemeProvider } from "@/components/shared/ThemeProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Peblo AI Notes — Your AI-Powered Workspace",
    template: "%s | Peblo AI Notes",
  },
  description: "The AI-powered collaborative notes workspace. Capture ideas, generate summaries, extract action items, and stay productive with the power of AI.",
  keywords: ["notes", "AI", "workspace", "productivity", "note-taking", "collaboration"],
  authors: [{ name: "Peblo AI" }],
  openGraph: {
    title: "Peblo AI Notes",
    description: "AI-powered notes workspace for modern teams",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange={false}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
