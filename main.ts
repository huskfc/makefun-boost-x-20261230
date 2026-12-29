// Boost X entry program.
// Reads POSTS.json beside this file, sanity checks the list, and writes
// the same list to MAKEFUN_OUTPUT_DIR (or /output). Deterministic: the
// output bytes depend only on POSTS.json, so both grader runs agree.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ALLOWED_HOSTS = new Set([
  "x.com",
  "www.x.com",
  "mobile.x.com",
  "twitter.com",
  "www.twitter.com",
  "mobile.twitter.com",
]);

function loadPosts(path: string): string[] {
  const doc: unknown = JSON.parse(readFileSync(path, "utf8"));
  if (typeof doc !== "object" || doc === null || Array.isArray(doc)) {
    throw new Error("POSTS.json must be an object");
  }
  const posts = (doc as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error("posts must be an array of 1 to 4 URLs");
  }
  const seen = new Set<string>();
  let handle = "";
  for (const entry of posts) {
    if (typeof entry !== "string" || entry !== entry.trim() || entry === "") {
      throw new Error("each post must be a non-empty URL string");
    }
    const url = new URL(entry);
    if (url.search !== "" || url.hash !== "") {
      throw new Error(`post URL must be clean: ${entry}`);
    }
    if (url.protocol !== "https:" || !ALLOWED_HOSTS.has(url.hostname)) {
      throw new Error(`bad post host: ${entry}`);
    }
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length !== 3 || parts[1] !== "status" || !/^[0-9]+$/.test(parts[2])) {
      throw new Error(`bad post path: ${entry}`);
    }
    if (!/^[A-Za-z0-9_]{1,15}$/.test(parts[0])) {
      throw new Error(`bad handle: ${entry}`);
    }
    const owner = parts[0].toLowerCase();
    if (handle === "") handle = owner;
    if (owner !== handle) throw new Error("all posts must share one handle");
    if (seen.has(parts[2])) throw new Error(`duplicate status id ${parts[2]}`);
    seen.add(parts[2]);
  }
  return posts as string[];
}

const here = dirname(fileURLToPath(import.meta.url));
const posts = loadPosts(join(here, "POSTS.json"));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n", "utf8");
console.log(`ok ${posts.length} posts`);
