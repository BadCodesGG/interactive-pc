import { graph, jsonLdString, siteNode, webApplication } from "@/lib/seo-kit";
import { APP_NAME, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site";

/**
 * The site's schema.org graph, rendered once by the root layout: the pc.badcodes.dev WebSite (part of
 * badcodes.dev, authored by its Person) and the app in it.
 */
export const SITE_JSON_LD = graph(
  siteNode({ url: SITE_URL, name: SITE_NAME, description: SITE_DESCRIPTION }),
  webApplication({
    url: SITE_URL,
    name: APP_NAME,
    description: SITE_DESCRIPTION,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any (web browser)",
    image: `${SITE_URL}/og.jpg`,
  }),
);

/** JSON for a `<script type="application/ld+json">` body, with `<` escaped. */
export function serializeJsonLd(data: unknown): string {
  return jsonLdString(data);
}
