import "./globals.css";
import { LangProvider } from "../lib/i18n";
export const metadata = { title: "Aimagly — See Mongolia clearly", description: "Explore how Mongolia’s land changes, with bite-sized lessons." };
export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" /></head>
      <body><LangProvider>{children}</LangProvider></body>
    </html>
  );
}
