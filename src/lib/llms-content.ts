import { pcCopy } from "@/data/pc";
import { llmsFullTxt, llmsTxt, ROOT_URL } from "@/lib/seo-kit";
import { HOME } from "@/lib/home-content";
import { APP_NAME, SITE_DESCRIPTION, SITE_URL } from "@/lib/site";

const parts = Object.values(pcCopy);

/** /llms.txt: what the site is and where to read more. */
export function llmsIndex(): string {
  return llmsTxt({
    name: APP_NAME,
    summary: SITE_DESCRIPTION,
    details: `${HOME.title}. ${HOME.intro}`,
    sections: [
      {
        title: "Pages",
        links: [
          { title: "Exploded view", url: `${SITE_URL}/`, description: "pull a gaming PC apart in 3D and read what each part does" },
          { title: "Build it", url: `${SITE_URL}/build`, description: "the game where you fit the parts in the right order" },
          { title: "Full text", url: `${SITE_URL}/llms-full.txt`, description: "the part descriptions as plain Markdown" },
        ],
      },
      {
        title: "About the author",
        links: [{ title: "badcodes.dev", url: ROOT_URL, description: "the other apps by the same author" }],
      },
    ],
  });
}

/** /llms-full.txt: the home page's own copy (headline, intro and every part's text), from the same sources the page renders. */
export function llmsFull(): string {
  return llmsFullTxt({
    name: APP_NAME,
    summary: SITE_DESCRIPTION,
    details: `${HOME.title}. ${HOME.intro}`,
    sections: [
      {
        title: "The parts",
        entries: parts.map((p) => ({
          title: p.label,
          body: [p.summary, p.function, p.whyItMatters, ...(p.funFact ? [p.funFact] : [])].join("\n\n"),
        })),
      },
    ],
  });
}
