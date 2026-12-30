import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = fileURLToPath(new URL("../", import.meta.url));
const sourceRoot = path.join(root, "src");
const environmentPath = "src/lib/env/server.ts";
const adapterPath = "src/lib/api/tapal-server.ts";
const generatedPath = "src/generated/tapal-server.d.ts";

const requiredFiles = [
  "src/app/(marketing)/page.tsx",
  "src/app/(legal)/privacy/page.tsx",
  "src/app/(legal)/terms/page.tsx",
  "src/app/api/health/route.ts",
  "contracts/tapal-server.openapi.json",
  generatedPath,
  adapterPath,
  environmentPath,
];

await Promise.all(requiredFiles.map((file) => access(path.join(root, file))));

function fail(source, node, message) {
  const location = source.getLineAndCharacterOfPosition(node.getStart(source));
  const file = path.relative(root, source.fileName);
  throw new Error(`${file}:${location.line + 1}:${location.character + 1}: ${message}`);
}

function visit(node, callback) {
  callback(node);
  ts.forEachChild(node, (child) => visit(child, callback));
}

async function sourceFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await sourceFiles(fullPath)));
    } else if (entry.isFile() && /\.(?:[cm]?[jt]s|[jt]sx)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

function parseSource(file, text) {
  const scriptKind = file.endsWith(".tsx")
    ? ts.ScriptKind.TSX
    : file.endsWith(".jsx")
      ? ts.ScriptKind.JSX
      : /\.[cm]?js$/.test(file)
        ? ts.ScriptKind.JS
        : ts.ScriptKind.TS;
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    scriptKind,
  );
  const diagnostic = source.parseDiagnostics?.[0];
  if (diagnostic) {
    throw new Error(
      `${path.relative(root, file)}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, " ")}`,
    );
  }
  return source;
}

function localModule(from, specifier) {
  if (specifier.startsWith("@/")) {
    return path.posix.normalize(`src/${specifier.slice(2)}`);
  }
  if (specifier.startsWith(".")) {
    return path.posix.normalize(path.posix.join(path.posix.dirname(from), specifier));
  }
  return null;
}

function withoutExtension(file) {
  return file.replace(/\.d\.[cm]?ts$/, "").replace(/\.(?:[cm]?[jt]s|[jt]sx)$/, "");
}

function isRestrictedModule(modulePath, target) {
  return modulePath !== null && withoutExtension(modulePath) === withoutExtension(target);
}

function stringValue(node) {
  return node && ts.isStringLiteralLike(node) ? node.text : null;
}

function checkImport(source, relativeFile, node, specifier) {
  const resolved = localModule(relativeFile, specifier);
  if (relativeFile !== adapterPath && isRestrictedModule(resolved, environmentPath)) {
    fail(source, node, "Only the typed Server adapter may import server environment access.");
  }
  if (
    relativeFile !== adapterPath &&
    (resolved === "src/generated" || resolved?.startsWith("src/generated/"))
  ) {
    fail(source, node, "Generated Server types must be consumed through the typed adapter.");
  }
  if (["node:http", "node:https", "http", "https", "undici", "axios", "got", "ky"].includes(specifier)) {
    fail(source, node, "Network clients must use uncached fetch inside the typed Server adapter.");
  }
}

function hasServerOnlyImport(source) {
  return source.statements.some(
    (node) =>
      ts.isImportDeclaration(node) &&
      node.importClause === undefined &&
      stringValue(node.moduleSpecifier) === "server-only",
  );
}

function assertTypedVersionResult(source) {
  const environmentImport = source.statements.some(
    (node) =>
      ts.isImportDeclaration(node) &&
      isRestrictedModule(localModule(adapterPath, stringValue(node.moduleSpecifier) ?? ""), environmentPath) &&
      node.importClause?.namedBindings &&
      ts.isNamedImports(node.importClause.namedBindings) &&
      node.importClause.namedBindings.elements.some(
        (element) => element.name.text === "readServerEnvironment",
      ),
  );
  if (!environmentImport) {
    fail(source, source, "Adapter must import the validated server environment reader.");
  }

  const typeImport = source.statements.some(
    (node) =>
      ts.isImportDeclaration(node) &&
      node.importClause?.isTypeOnly === true &&
      isRestrictedModule(localModule(adapterPath, stringValue(node.moduleSpecifier) ?? ""), generatedPath) &&
      node.importClause.namedBindings &&
      ts.isNamedImports(node.importClause.namedBindings) &&
      node.importClause.namedBindings.elements.some(
        (element) =>
          element.name.text === "components" &&
          (element.propertyName?.text ?? "components") === "components",
      ),
  );
  if (!typeImport) {
    fail(source, source, "Adapter must import generated components as a type.");
  }

  const alias = source.statements.find(
    (node) => ts.isTypeAliasDeclaration(node) && node.name.text === "ServiceVersionResponse",
  );
  const schema = alias?.type;
  const schemas = schema && ts.isIndexedAccessTypeNode(schema) ? schema.objectType : null;
  const schemaIndex = schema && ts.isIndexedAccessTypeNode(schema) && ts.isLiteralTypeNode(schema.indexType)
    ? schema.indexType.literal
    : null;
  const schemasIndex = schemas && ts.isIndexedAccessTypeNode(schemas) && ts.isLiteralTypeNode(schemas.indexType)
    ? schemas.indexType.literal
    : null;
  const referencesGeneratedType =
    stringValue(schemaIndex) === "ServiceVersionResponse" &&
    stringValue(schemasIndex) === "schemas" &&
    schemas &&
    ts.isIndexedAccessTypeNode(schemas) &&
    ts.isTypeReferenceNode(schemas.objectType) &&
    schemas.objectType.typeName.getText(source) === "components";
  if (!referencesGeneratedType) {
    fail(source, alias ?? source, "ServiceVersionResponse must reference the generated schema type.");
  }

  const parser = source.statements.find(
    (node) => ts.isFunctionDeclaration(node) && node.name?.text === "parseServiceVersionResponse",
  );
  if (
    !parser?.body ||
    !parser.type ||
    !ts.isTypeReferenceNode(parser.type) ||
    parser.type.typeName.getText(source) !== "ServiceVersionResponse"
  ) {
    fail(source, parser ?? source, "Version payloads need a runtime parser returning the generated schema alias.");
  }

  const versionFunction = source.statements.find(
    (node) => ts.isFunctionDeclaration(node) && node.name?.text === "getTapalServerVersion",
  );
  if (!versionFunction?.body || !versionFunction.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) {
    fail(source, source, "Adapter must export getTapalServerVersion.");
  }

  const returns = [];
  let versionFetches = 0;
  let environmentReads = 0;
  visit(versionFunction.body, (node) => {
    if (ts.isReturnStatement(node)) returns.push(node);
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      if (node.expression.text === "fetch") versionFetches += 1;
      if (node.expression.text === "readServerEnvironment") environmentReads += 1;
    }
  });
  if (
    versionFetches === 0 ||
    environmentReads === 0 ||
    returns.length === 0 ||
    returns.some(
      (node) =>
        !node.expression ||
        !ts.isCallExpression(node.expression) ||
        !ts.isIdentifier(node.expression.expression) ||
        node.expression.expression.text !== "parseServiceVersionResponse",
    )
  ) {
    fail(source, versionFunction, "Version requests must use the environment reader and return through the runtime parser.");
  }
}

function assertUncachedFetch(source, call) {
  const options = call.arguments[1];
  if (!options || !ts.isObjectLiteralExpression(options)) {
    fail(source, call, "Server fetch needs a literal options object with cache: no-store.");
  }
  const properties = options.properties;
  if (properties.some((property) => !ts.isPropertyAssignment(property) || ts.isComputedPropertyName(property.name))) {
    fail(source, call, "Server fetch options must use static, non-spread properties.");
  }
  const cache = properties.filter((property) => stringValue(property.name) === "cache" ||
    (ts.isIdentifier(property.name) && property.name.text === "cache"));
  const redirect = properties.filter((property) => stringValue(property.name) === "redirect" ||
    (ts.isIdentifier(property.name) && property.name.text === "redirect"));
  if (
    cache.length !== 1 ||
    stringValue(cache[0].initializer) !== "no-store" ||
    redirect.length !== 1 ||
    stringValue(redirect[0].initializer) !== "error" ||
    properties.some((property) => stringValue(property.name) === "next" ||
      (ts.isIdentifier(property.name) && property.name.text === "next"))
  ) {
    fail(source, call, "Every Server fetch must use no-store and reject redirects.");
  }
}

let adapterFetches = 0;
for (const file of await sourceFiles(sourceRoot)) {
  const relativeFile = path.relative(root, file).split(path.sep).join("/");
  const source = parseSource(file, await readFile(file, "utf8"));

  if ([environmentPath, adapterPath].includes(relativeFile) && !hasServerOnlyImport(source)) {
    fail(source, source, "Server environment and adapter modules must import server-only.");
  }
  if (relativeFile === adapterPath) assertTypedVersionResult(source);

  visit(source, (node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) {
      const specifier = stringValue(node.moduleSpecifier);
      if (specifier !== null) checkImport(source, relativeFile, node, specifier);
    }
    if (ts.isCallExpression(node)) {
      if (
        node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) && node.expression.text === "require")
      ) {
        const dynamicSpecifier = stringValue(node.arguments[0]);
        if (dynamicSpecifier === null) {
          fail(source, node, "Dynamic import and require paths must be static for architecture review.");
        }
        checkImport(source, relativeFile, node, dynamicSpecifier);
      }
      if (ts.isIdentifier(node.expression) && node.expression.text === "fetch") {
        if (relativeFile !== adapterPath) {
          fail(source, node, "Server requests must use the typed adapter, not direct fetch.");
        }
        adapterFetches += 1;
        assertUncachedFetch(source, node);
      }
    }
    if (
      (ts.isIdentifier(node) && node.text === "fetch" &&
        (relativeFile !== adapterPath || !ts.isCallExpression(node.parent) || node.parent.expression !== node)) ||
      (ts.isElementAccessExpression(node) && stringValue(node.argumentExpression) === "fetch")
    ) {
      fail(source, node, "Direct fetch access outside uncached adapter calls is forbidden.");
    }
    if (
      relativeFile !== environmentPath &&
      ((ts.isIdentifier(node) && node.text === "TAPAL_API_BASE_URL") ||
        (ts.isStringLiteralLike(node) && node.text === "TAPAL_API_BASE_URL"))
    ) {
      fail(source, node, "Server API base URL may be read only by the server environment module.");
    }
  });
}

if (adapterFetches === 0) {
  throw new Error("Typed Server adapter must make at least one uncached fetch.");
}

console.log("Website architecture contract passed.");
