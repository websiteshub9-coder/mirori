import { BrandSocialIcon } from "@/components/icons/brand-social-icon";
import type { SocialLinkContent } from "@/types/content";

type Props = {
  links?: SocialLinkContent[] | null;
  className?: string;
};

/**
 * Header social icons. Only renders when CMS provides URLs —
 * never invents platforms or destinations.
 */
export function HeaderSocialLinks({ links, className }: Props) {
  const items = (links ?? []).filter((link) => link.url?.trim());
  if (items.length === 0) return null;

  return (
    <ul
      className={className ?? "flex items-center gap-0.5 sm:gap-3"}
      aria-label="Social media"
    >
      {items.map((link) => (
        <li key={`${link.platform}-${link.url}`} className="flex items-center">
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition duration-200 hover:scale-110 hover:bg-pale-blue/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon sm:h-11 sm:w-11"
            aria-label={link.label?.trim() || link.platform}
          >
            <BrandSocialIcon
              platform={link.platform}
              className="h-[1.15rem] w-[1.15rem] sm:h-[1.55rem] sm:w-[1.55rem]"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}
