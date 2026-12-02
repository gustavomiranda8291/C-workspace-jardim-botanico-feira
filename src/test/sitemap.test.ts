import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { sitemapStaticPaths, sitemapXML } from "@/lib/sitemap";

describe("Public sitemap", () => {
  it("includes public pages without login or protected panel", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(sitemapStaticPaths(router)).toEqual(["/", "/feirantes", "/feirantes/manual"]);
  });
  it("uses the published origin and omits fabricated update dates", () => {
    const xml = sitemapXML("https://jardim-botanico-market-hub.lovable.app", [{ path: "/" }]);
    expect(xml).toContain("<loc>https://jardim-botanico-market-hub.lovable.app/</loc>");
    expect(xml).not.toContain("<lastmod>");
  });
  it("rejects external and query-bearing paths", () => {
    expect(() => sitemapXML("https://jardim-botanico-market-hub.lovable.app", [{ path: "//other.example/" }])).toThrow();
    expect(() => sitemapXML("https://jardim-botanico-market-hub.lovable.app", [{ path: "/?private=true" }])).toThrow();
  });
});