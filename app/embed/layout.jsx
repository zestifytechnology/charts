export const metadata = {
  robots: { index: false, follow: false },
};

export default function EmbedLayout({ children }) {
  return <div className="min-h-screen">{children}</div>;
}
