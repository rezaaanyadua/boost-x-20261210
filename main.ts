// Entry program for the make.fun Boost X daily bounty (boost-x-daily-20261210-2000).
//
// The entry itself is the four X posts listed in POSTS.json: each one quotes or
// replies to a different @makefunai post from the pool, posted from the public
// account @zkii_gr, which also liked each answered @makefunai post. This program
// only hands the list over: it reads POSTS.json from the repository and writes
// the exact same bytes to the output directory, then exits 0. Nothing it writes
// is scored; the house reads POSTS.json from the repository and the posts from X.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function pickDir(envName: string, fallback: string): string {
  const value = process.env[envName];
  return value !== undefined && value !== "" ? value : fallback;
}

function fail(message: string): never {
  console.error(`boost-x entry: ${message}`);
  process.exit(1);
}

function main(): void {
  const sourceDir = pickDir("MAKEFUN_BOT_DIR", "/bot");
  const targetDir = pickDir("MAKEFUN_OUTPUT_DIR", "/output");
  const sourcePath = join(sourceDir, "POSTS.json");

  let raw: Buffer;
  try {
    raw = readFileSync(sourcePath);
  } catch (error) {
    fail(`could not read ${sourcePath}: ${(error as Error).message}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.toString("utf8"));
  } catch (error) {
    fail(`POSTS.json is not valid JSON: ${(error as Error).message}`);
  }

  if (parsed === null || typeof parsed !== "object") {
    fail("POSTS.json must hold a JSON object with a posts list");
  }
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    fail("POSTS.json must name between 1 and 4 posts");
  }
  for (const post of posts) {
    if (
      typeof post !== "string" ||
      !/^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(post)
    ) {
      fail(`not a post address: ${String(post)}`);
    }
  }

  mkdirSync(targetDir, { recursive: true });
  writeFileSync(join(targetDir, "POSTS.json"), raw);
}

main();
