export const metadata = {
  title: "Mirori CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen min-h-screen overflow-hidden bg-white text-black">{children}</div>
  );
}
