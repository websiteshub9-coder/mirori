import { portableTextToParagraphs } from "@/lib/content/portable-text";
import { cn } from "@/lib/utils/cn";

type Props = {
  value: unknown;
  className?: string;
  paragraphClassName?: string;
};

/** Safe Portable Text renderer — paragraphs only, no raw HTML. */
export function RichTextBlocks({ value, className, paragraphClassName }: Props) {
  const paragraphs = portableTextToParagraphs(value);
  if (paragraphs.length === 0) return null;

  return (
    <div className={cn("space-y-4", className)}>
      {paragraphs.map((paragraph) => (
        <p
          key={paragraph.slice(0, 64)}
          className={cn("text-base leading-relaxed text-muted", paragraphClassName)}
        >
          {paragraph}
        </p>
      ))}
    </div>
  );
}
