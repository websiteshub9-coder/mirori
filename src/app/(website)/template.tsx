import { PageEnter } from "@/components/navigation/page-enter";

/**
 * Remounts on route change so page-enter motion can run without wrapping
 * the whole website layout chrome (header/footer stay put).
 */
export default function WebsiteTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PageEnter>{children}</PageEnter>;
}
