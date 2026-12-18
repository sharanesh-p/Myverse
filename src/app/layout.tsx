import type { Metadata } from "next";
import "@fontsource-variable/outfit";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { VisitorPreferencesProvider } from "@/context/VisitorContext";

export const metadata: Metadata = {
  title: "MYVERSE — Personal Entertainment Universe",
  description:
    "Your World. Your Stories. Your Memories. A cosmic anime-inspired personal archive of games, anime, manga, movies, dramas, books, and music.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#090714] text-[#F5F3FF]">
        <VisitorPreferencesProvider>{children}</VisitorPreferencesProvider>
      </body>
    </html>
  );
}
