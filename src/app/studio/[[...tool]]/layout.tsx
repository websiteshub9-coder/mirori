export const metadata = {
  title: "Mirori CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <div className="mirori-studio relative h-dvh overflow-hidden bg-[#0b1a33]">{children}</div>;
}
