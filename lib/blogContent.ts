export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

const slugifyHeading = (text: string): string =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "section";

/**
 * Extracts h2/h3 headings for Table of Contents and injects unique anchor IDs
 * into the HTML string so sidebar TOC links scroll smoothly to each section.
 */
export const processBlogHtml = (
  html: string,
): { htmlWithIds: string; headings: TocHeading[] } => {
  if (!html) return { htmlWithIds: "", headings: [] };

  const headings: TocHeading[] = [];
  const usedIds = new Map<string, number>();

  const htmlWithIds = html.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (match, levelStr: string, attrs: string, innerHtml: string) => {
      const plainText = innerHtml.replace(/<[^>]*>/g, "").trim();
      if (!plainText) return match;

      const baseId = slugifyHeading(plainText);
      const count = usedIds.get(baseId) ?? 0;
      usedIds.set(baseId, count + 1);
      const id = count === 0 ? baseId : `${baseId}-${count}`;

      headings.push({
        id,
        text: plainText,
        level: Number(levelStr) as 2 | 3,
      });

      const cleanedAttrs = attrs.replace(/\sid=(["']).*?\1/gi, "");
      return `<h${levelStr}${cleanedAttrs} id="${id}">${innerHtml}</h${levelStr}>`;
    },
  );

  return { htmlWithIds, headings };
};
