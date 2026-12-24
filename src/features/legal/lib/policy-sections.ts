import { stegaClean } from "next-sanity";

type Block = { _type?: string; _key?: string; style?: string; children?: Array<{ text?: string }> };
export type PolicySection = { id: string; title: string; blocks: Block[] };

const textOf = (block: Block) =>
  stegaClean((block.children ?? []).map((child) => child.text ?? "").join("")).trim();

function slugify(text: string): string {
  return text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Every large heading starts a numbered section. Text before the first one is the opening. */
export function splitPolicySections(body: unknown): { opening: Block[]; sections: PolicySection[] } {
  const opening: Block[] = [];
  const sections: PolicySection[] = [];
  const used = new Set<string>();
  for (const block of Array.isArray(body) ? (body as Block[]) : []) {
    const title = block?._type === "block" && block.style === "h2" ? textOf(block) : "";
    if (title) {
      const base = slugify(title) || "section";
      let id = base;
      for (let copy = 2; used.has(id); copy += 1) id = `${base}-${copy}`;
      used.add(id);
      sections.push({ id, title, blocks: [] });
    } else {
      (sections.at(-1)?.blocks ?? opening).push(block);
    }
  }
  return { opening, sections };
}
