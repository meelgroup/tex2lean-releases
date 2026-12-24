// Validate the npm artifact attached to a public release before installing or publishing it.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";

export function verifyNpmRelease(directory, tag) {
  assert.match(tag, /^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, "expected a version tag");
  const version = tag.slice(1);
  const filename = `tex2lean-${version}.tgz`;
  const archive = join(directory, filename);
  const checksum = readFileSync(join(directory, "npm-checksums.txt"), "utf8");
  const digest = createHash("sha256").update(readFileSync(archive)).digest("hex");
  assert.equal(checksum, `${digest}  ${filename}\n`, "npm checksum mismatch");

  const tar = (args) => execFileSync("tar", [...args, archive], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  const paths = tar(["-tzf"]).trim().split(/\r?\n/).sort();
  assert.deepEqual(paths, ["package/LICENSE", "package/README.md", "package/cli.cjs", "package/package.json"],
    "npm archive contains unexpected or duplicate files");
  assert.ok(tar(["-tvzf"]).trim().split(/\r?\n/).every((line) => line.startsWith("-")),
    "npm archive must contain only regular files");
  const manifest = JSON.parse(execFileSync("tar", ["-xOzf", archive, "package/package.json"], { encoding: "utf8" }));
  assert.deepEqual(manifest, npmManifest(version), "unexpected npm package metadata");
  const cli = execFileSync("tar", ["-xOzf", archive, "package/cli.cjs"], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  assert.ok(cli.startsWith("#!/usr/bin/env node\n"), "missing CLI executable header");
  assert.ok(!cli.includes("sourceMappingURL="), "source maps must not ship");
  return { archive, filename, version };
}

export function npmManifest(version) {
  return {
    name: "tex2lean",
    version,
    description: "Turn mathematical results from a paper into a Lean 4 project.",
    license: "SEE LICENSE IN LICENSE",
    homepage: "https://tex2lean.com",
    repository: { type: "git", url: "git+https://github.com/meelgroup/tex2lean-releases.git" },
    bugs: { url: "https://github.com/meelgroup/tex2lean-releases/issues" },
    engines: { node: ">=22.14.0" },
    bin: { tex2lean: "cli.cjs" },
    files: ["cli.cjs", "README.md", "LICENSE"],
    publishConfig: { access: "public", registry: "https://registry.npmjs.org/" },
  };
}

// A retry may finish a failed run, but must never silently accept different bytes.
export async function npmVersionExists(archive, version, request = fetch) {
  const response = await request(`https://registry.npmjs.org/tex2lean/${encodeURIComponent(version)}`);
  if (response.status === 404) return false;
  assert.equal(response.status, 200, `npm registry returned ${response.status}`);
  const metadata = await response.json();
  assert.equal(metadata.name, "tex2lean");
  assert.equal(metadata.version, version);
  const integrity = `sha512-${createHash("sha512").update(readFileSync(archive)).digest("base64")}`;
  assert.equal(metadata.dist?.integrity, integrity, "npm already contains different bytes for this version");
  return true;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const result = verifyNpmRelease(resolve(process.argv[2] ?? "out/npm"), process.argv[3]);
  console.log(`Verified ${result.filename}`);
}
