import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const websiteRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const contractPath = join(websiteRoot, "contracts", "tapal-server.openapi.json");
const checkedInTypes = join(websiteRoot, "src", "generated", "tapal-server.d.ts");
const generator = join(websiteRoot, "node_modules", "openapi-typescript", "bin", "cli.js");

if (![contractPath, checkedInTypes, generator].every(existsSync)) {
  console.error("Website API contract, generated types, or locked local generator is unavailable.");
  process.exitCode = 1;
} else {
  const temporaryRoot = realpathSync(tmpdir());
  const temporaryRelativeToWebsite = relative(realpathSync(websiteRoot), temporaryRoot);
  const temporaryRootIsInWebsite =
    temporaryRelativeToWebsite === "" ||
    (temporaryRelativeToWebsite !== ".." &&
      !temporaryRelativeToWebsite.startsWith(`..${sep}`) &&
      !isAbsolute(temporaryRelativeToWebsite));
  if (temporaryRootIsInWebsite) {
    console.error("Website API check needs a temporary directory outside the Website repository.");
    process.exitCode = 1;
  } else {
    const checkDirectory = mkdtempSync(join(temporaryRoot, "tapal-api-contract-check-"));
    try {
      const temporaryTypes = join(checkDirectory, "tapal-server.d.ts");
      const generation = spawnSync(
        process.execPath,
        [generator, pathToFileURL(contractPath).href, "-o", pathToFileURL(temporaryTypes).href],
        {
          cwd: checkDirectory,
          stdio: "inherit",
        },
      );
      if (generation.error) {
        console.error(`Website API generation failed: ${generation.error.message}`);
        process.exitCode = 1;
      } else if (generation.status !== 0) {
        process.exitCode = generation.status ?? 1;
      } else if (!readFileSync(temporaryTypes).equals(readFileSync(checkedInTypes))) {
        console.error("Website API declarations are stale. Run npm run generate:api and review the change.");
        process.exitCode = 1;
      } else {
        console.log("Website API declarations match the promoted contract.");
      }
    } finally {
      rmSync(checkDirectory, { recursive: true, force: true });
    }
  }
}
