import { readFileSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

const srcRoot = new URL("../src/", import.meta.url);

function resolveTsCandidate(baseUrl) {
  const cleanHref = baseUrl.href.split("?")[0] ?? baseUrl.href;
  const normalizedBase = cleanHref.replace(/\/$/, "");
  const candidates = [
    new URL(cleanHref),
    new URL(`${normalizedBase}.ts`),
    new URL(`${normalizedBase}.tsx`),
    new URL(`${normalizedBase}/index.ts`),
  ];

  for (const candidate of candidates) {
    const filePath = fileURLToPath(candidate);
    if (statSync(filePath, { throwIfNoEntry: false })?.isFile()) {
      return candidate.href;
    }
  }

  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only") {
      return {
        shortCircuit: true,
        url: "data:text/javascript,",
      };
    }

    if (specifier.startsWith("@/")) {
      const resolvedUrl = resolveTsCandidate(new URL(specifier.slice(2), srcRoot));
      if (resolvedUrl !== null) {
        return {
          shortCircuit: true,
          url: resolvedUrl,
        };
      }
    }

    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      context.parentURL?.startsWith("file:///")
    ) {
      const [pathPart, queryPart] = specifier.split("?");
      if (pathPart && !/\.(?:[cm]?[jt]s|[jt]sx|json)$/i.test(pathPart)) {
        const resolvedUrl = resolveTsCandidate(new URL(pathPart, context.parentURL));
        if (resolvedUrl !== null) {
          return {
            shortCircuit: true,
            url: queryPart ? `${resolvedUrl}?${queryPart}` : resolvedUrl,
          };
        }
      }
    }

    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith("file:///") && /\.tsx?(?:\?|$)/.test(url)) {
      const cleanPath = fileURLToPath(url.split("?")[0] ?? url);
      return {
        shortCircuit: true,
        format: "module-typescript",
        source: readFileSync(cleanPath, "utf8"),
      };
    }

    return nextLoad(url, context);
  },
});
