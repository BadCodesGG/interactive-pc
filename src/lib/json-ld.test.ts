import { describe, expect, it } from "vitest";
import { serializeJsonLd, SITE_JSON_LD } from "./json-ld";
import { APP_NAME, SITE_DESCRIPTION, SITE_URL } from "./site";

describe("site JSON-LD", () => {
  const nodes = (SITE_JSON_LD as unknown as { "@graph": Record<string, unknown>[] })["@graph"];
  const app = () => nodes.find((n) => n["@type"] === "WebApplication")!;

  it("is a schema.org graph holding the WebSite and the WebApplication", () => {
    expect(SITE_JSON_LD["@context"]).toBe("https://schema.org");
    expect(nodes.map((n) => n["@type"])).toEqual(["WebSite", "WebApplication"]);
    expect(app()).toMatchObject({
      name: APP_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any (web browser)",
    });
  });

  it("names the app exactly \"Interactive PC Teardown\"", () => {
    expect(app().name).toBe("Interactive PC Teardown");
  });

  it("serialises to JSON that parses back to the same object", () => {
    expect(JSON.parse(serializeJsonLd(SITE_JSON_LD))).toEqual(SITE_JSON_LD);
  });

  it("escapes < so a value cannot close the script element", () => {
    const html = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(html).not.toContain("<");
    expect(html).toContain("\\u003c/script>");
    expect(JSON.parse(html)).toEqual({ name: "</script><script>alert(1)</script>" });
  });
});
