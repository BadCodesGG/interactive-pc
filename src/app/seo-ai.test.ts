import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import robots from "./robots";
import { GET as indexNowKey } from "./indexnow/[key]/route";
import { GET as llmsFullGet } from "./llms-full.txt/route";
import { GET as llmsGet } from "./llms.txt/route";
// next.config.ts sits outside src, so a relative import is the only way in.
import nextConfig from "../../next.config";
import { HOME } from "@/lib/home-content";
import { llmsFull, llmsIndex } from "@/lib/llms-content";
import { pcCopy } from "@/data/pc";
import { SITE_JSON_LD } from "@/lib/json-ld";
import { SITE_URL } from "@/lib/site";

// The layout calls next/font at module scope, which only the Next compiler provides.
vi.mock("next/font/google", () => ({ IBM_Plex_Mono: () => ({ variable: "" }), Manrope: () => ({ variable: "" }) }));

const BOTS = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User",
  "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot",
];

describe("edge 1: the home page has exactly one server-rendered h1", () => {
  it("renders one h1 carrying the home title", async () => {
    const { default: Page } = await import("./page");
    const html = renderToStaticMarkup(createElement(Page));
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toContain(HOME.title);
  });
});

describe("edge 2: robots allows all 11 AI bots and keeps the closed rewrite target", () => {
  it("names every bot, allows each, and disallows /indexnow/ in every group", () => {
    const r = robots();
    const rules = [r.rules].flat();
    expect(rules.map((g) => g.userAgent)).toEqual(["*", ...BOTS]);
    for (const g of rules) {
      expect(g.allow).toBe("/");
      expect(g.disallow).toEqual(["/indexnow/"]);
    }
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe("edge 3: llms-full.txt carries the visible home text from the same source", () => {
  it("has the headline, the intro and every part's copy", () => {
    const full = llmsFull();
    expect(full.startsWith("# Interactive PC Teardown\n\n> ")).toBe(true);
    expect(full).toContain(HOME.title);
    expect(full).toContain(HOME.intro);
    for (const part of Object.values(pcCopy)) {
      // The kit escapes brackets and parentheses in entry titles.
      expect(full).toContain(part.label.replace(/[\\[\]()]/g, "\\$&"));
      expect(full).toContain(part.summary);
      expect(full).toContain(part.function);
    }
    expect(full + llmsIndex()).not.toContain("\u2014");
  });

  it("llms.txt links to the full text and badcodes.dev", () => {
    const index = llmsIndex();
    expect(index).toContain(`(${SITE_URL}/llms-full.txt)`);
    expect(index).toContain("(https://badcodes.dev)");
  });

  it("the routes serve the same text", async () => {
    expect(await (await llmsFullGet()).text()).toBe(llmsFull());
    expect(await (await llmsGet()).text()).toBe(llmsIndex());
  });
});

describe("edge 4: the JSON-LD graph resolves to badcodes.dev ids and keeps the WebApplication", () => {
  const nodes = (SITE_JSON_LD as unknown as { "@graph": Record<string, unknown>[] })["@graph"] ?? [];
  it("WebSite is part of badcodes.dev, authored by its Person", () => {
    const site = nodes.find((n) => n["@type"] === "WebSite");
    expect(site?.isPartOf).toEqual({ "@id": "https://badcodes.dev/#website" });
    expect(site?.author).toEqual({ "@id": "https://badcodes.dev/#person" });
  });
  it("WebApplication keeps its name and sits in the site", () => {
    const app = nodes.find((n) => n["@type"] === "WebApplication");
    expect(app?.name).toBe("Interactive PC Teardown");
    expect(app?.isPartOf).toEqual({ "@id": `${SITE_URL}/#website` });
    expect(app?.author).toEqual({ "@id": "https://badcodes.dev/#person" });
  });
});

describe("edge 5: IndexNow key route", () => {
  const KEY = "0123456789abcdef0123456789abcdef";
  const ctx = (key: string) => ({ params: Promise.resolve({ key }) });
  const req = new Request("http://localhost/");
  async function withKey<T>(value: string | undefined, run: () => Promise<T>) {
    const before = process.env.INDEXNOW_KEY;
    if (value === undefined) delete process.env.INDEXNOW_KEY;
    else process.env.INDEXNOW_KEY = value;
    try {
      return await run();
    } finally {
      if (before === undefined) delete process.env.INDEXNOW_KEY;
      else process.env.INDEXNOW_KEY = before;
    }
  }

  it("404s on a wrong key and when the env is unset or empty, 200 on the key", async () => {
    await withKey(KEY, async () => {
      expect((await indexNowKey(req, ctx("not-the-key-at-all"))).status).toBe(404);
      const ok = await indexNowKey(req, ctx(KEY));
      expect(ok.status).toBe(200);
      expect(await ok.text()).toBe(KEY);
    });
    await withKey(undefined, async () => expect((await indexNowKey(req, ctx(KEY))).status).toBe(404));
    await withKey("", async () => expect((await indexNowKey(req, ctx(""))).status).toBe(404));
  });

  it("the rewrite sends /<key>.txt to the key route, and /llms-full.txt is not left to it", async () => {
    const rewrites = (await nextConfig.rewrites?.()) as { source: string; destination: string }[];
    expect(rewrites).toEqual([{ source: "/:key([A-Za-z0-9-]{8,128}).txt", destination: "/indexnow/:key" }]);
    // llms-full.txt matches the key pattern, so it only works because static routes are checked first.
    expect(/^[A-Za-z0-9-]{8,128}$/.test("llms-full")).toBe(true);
    const { existsSync } = await import("node:fs");
    expect(existsSync("src/app/llms-full.txt/route.ts")).toBe(true);
  });
});

describe("footer", () => {
  it("links Part of badcodes.dev to the root site", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("src/app/layout.tsx", "utf8");
    expect(src).toMatch(/href="https:\/\/badcodes\.dev"[\s\S]{0,200}Part of badcodes\.dev/);
  });
});
