import { access, readFile } from "node:fs/promises";

const requiredFiles = [
  "src/app/(marketing)/page.tsx",
  "src/app/(legal)/privacy/page.tsx",
  "src/app/(legal)/terms/page.tsx",
  "src/app/api/health/route.ts",
  "contracts/tapal-server.openapi.json",
  "src/generated/tapal-server.d.ts",
  "src/lib/api/tapal-server.ts",
  "src/lib/env/server.ts",
];

await Promise.all(requiredFiles.map((file) => access(file)));

const environmentSource = await readFile("src/lib/env/server.ts", "utf8");
if (!environmentSource.includes('import "server-only"')) {
  throw new Error("Server environment access must remain server-only.");
}

const clientSource = await readFile("src/lib/api/tapal-server.ts", "utf8");
if (!clientSource.includes('cache: "no-store"')) {
  throw new Error("Server API calls must declare their cache policy.");
}

if (!clientSource.includes('from "@/generated/tapal-server"')) {
  throw new Error("Server API types must come from the promoted OpenAPI contract.");
}

console.log("Website architecture contract passed.");
