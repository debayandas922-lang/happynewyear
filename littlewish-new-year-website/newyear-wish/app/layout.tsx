import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Little Wish | New Year",
  description: "Make a New Year wish that feels like it was made just for them.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}