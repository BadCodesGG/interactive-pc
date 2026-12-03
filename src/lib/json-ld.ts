import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site";

/** The site's schema.org description, rendered once by the root layout. */
export const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  author: { "@type": "Organization", name: "BadCodes", url: "https://badcodes.dev" },
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any (web browser)",
} as const;

/**
 * JSON for a `<script type="application/ld+json">` body. `<` is written as `<`, which JSON reads
 * back as the same character, so no value can close the script element early.
 */
export function jsonLdHtml(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
