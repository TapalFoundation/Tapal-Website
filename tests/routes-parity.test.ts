import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const websiteRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const CANONICAL_ROUTES: Array<{
  id: string;
  href: string;
  file: string;
  requiredTerms: string[];
}> = [
  {
    id: "TAP-WEB-01",
    href: "/",
    file: "src/app/(marketing)/page.tsx",
    requiredTerms: ["Local-first", "Optional text-only AI"],
  },
  {
    id: "TAP-WEB-02",
    href: "/features",
    file: "src/app/(marketing)/features/page.tsx",
    requiredTerms: ["Quick Action", "text-only"],
  },
  {
    id: "TAP-WEB-03",
    href: "/download",
    file: "src/app/(marketing)/download/page.tsx",
    requiredTerms: ["No", "GitHub Releases", "checksum"],
  },
  {
    id: "TAP-WEB-04",
    href: "/free-and-open-source",
    file: "src/app/(marketing)/free-and-open-source/page.tsx",
    requiredTerms: ["Apache-2.0", "Sovereign"],
  },
  {
    id: "TAP-WEB-05",
    href: "/help/get-started",
    file: "src/app/(marketing)/help/get-started/page.tsx",
    requiredTerms: ["Known Empty", "Stop receipts"],
  },
  {
    id: "TAP-WEB-06",
    href: "/privacy",
    file: "src/app/(legal)/privacy/page.tsx",
    requiredTerms: ["Preliminary", "On-device"],
  },
  {
    id: "TAP-WEB-07",
    href: "/legal",
    file: "src/app/(legal)/legal/page.tsx",
    requiredTerms: ["Apache", "Tapal Foundation"],
  },
];

describe("Website TAP-WEB-01..07 route parity", () => {
  it("contains all seven canonical routes and /terms with truthful pre-release disclosures", () => {
    for (const route of CANONICAL_ROUTES) {
      const fullPath = resolve(websiteRoot, route.file);
      assert.equal(existsSync(fullPath), true, `Missing route file for ${route.id}: ${route.file}`);
      const content = readFileSync(fullPath, "utf8");
      assert.match(content, /export default function /);
      for (const term of route.requiredTerms) {
        assert.equal(
          content.includes(term),
          true,
          `Route ${route.id} (${route.href}) should disclose '${term}'.`,
        );
      }
      assert.equal(content.includes("http://"), false, `Route ${route.id} must not link insecure http:// resources.`);
    }

    assert.equal(existsSync(resolve(websiteRoot, "src/app/(legal)/terms/page.tsx")), true);
  });

  it("exposes all canonical routes in SiteHeader and SiteFooter without invoking network fetch", () => {
    const header = readFileSync(resolve(websiteRoot, "src/components/site-header.tsx"), "utf8");
    const footer = readFileSync(resolve(websiteRoot, "src/components/site-footer.tsx"), "utf8");

    for (const href of ["/", "/features", "/download", "/free-and-open-source", "/help/get-started", "/privacy", "/terms", "/legal"]) {
      assert.equal(header.includes(`href="${href}"`), true, `SiteHeader missing href ${href}`);
      assert.equal(footer.includes(`href="${href}"`), true, `SiteFooter missing href ${href}`);
    }
  });
});
