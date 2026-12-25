import "./globals.css";

export const metadata = {
  title: "Zestify Internal — Notion Charts",
  description: "Dashboard internal chart dari data Notion Workspace Zestify",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
