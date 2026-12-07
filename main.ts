// Entry program for the make.fun boost-x bounty boost-x-daily-20261207-2000.
//
// The entry itself is the four public X posts listed in POSTS.json: quote posts by
// @aliffani03 boosting @makefunai's newest posts, each carrying its play code. The
// house reads POSTS.json from this repository and scores the posts from X
// (2 points per repost or quote, 1 per like). This program's job is to hand
// POSTS.json over intact: it reads the file, validates its shape, copies it to the
// output directory, and prints a deterministic summary of what it found.
//
// Node 22, standard library only. No network, no wall clock, no randomness: the
// output depends only on the bytes of POSTS.json, so two runs write identical
// bytes. Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));

// In the grader the repository is mounted at /bot; locally the script sits in the
// repository root, so fall back to its own directory when /bot is absent.
const BOT_DIR =
  process.env.MAKEFUN_BOT_DIR ?? (existsSync('/bot/POSTS.json') ? '/bot' : SCRIPT_DIR);
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Capture the handle and the numeric status id separately so the summary can
// name each post's author and id, and so a list mixing two authors is caught.
const POST_URL = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const MAX_POSTS = 4;

interface PostRef {
  url: string;
  handle: string;
  statusId: string;
}

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const postsPath = join(BOT_DIR, 'POSTS.json');

let raw: string;
try {
  raw = readFileSync(postsPath, 'utf8');
} catch (err) {
  fail(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
  fail('POSTS.json must hold a JSON object');
}

const posts = (parsed as Record<string, unknown>)['posts'];
if (!Array.isArray(posts)) {
  fail('POSTS.json must hold a "posts" array');
}
if (posts.length === 0 || posts.length > MAX_POSTS) {
  fail(`"posts" must name between 1 and ${MAX_POSTS} posts, found ${posts.length}`);
}

const seen = new Set<string>();
const refs: PostRef[] = [];
let author: string | null = null;
for (const entry of posts) {
  if (typeof entry !== 'string') {
    fail('every entry in "posts" must be a string');
  }
  const match = POST_URL.exec(entry);
  if (match === null) {
    fail(`not an X post address of the form https://x.com/<handle>/status/<id>: ${entry}`);
  }
  if (seen.has(entry)) {
    fail(`duplicate post address: ${entry}`);
  }
  seen.add(entry);
  const [, handle, statusId] = match;
  // The bounty scores one account's posts, so every entry must name the
  // same author; a list spanning two handles is not a valid entry.
  if (author === null) {
    author = handle;
  } else if (handle !== author) {
    fail(`posts must all come from one handle, found @${author} and @${handle}`);
  }
  refs.push({ url: entry, handle, statusId });
}

// Hand POSTS.json over byte for byte. The output directory is /output in the
// grader; if it cannot be created (a bare local run), fall back to ./out beside
// this script so the program still finishes cleanly.
let outputDir = OUTPUT_DIR;
try {
  mkdirSync(outputDir, { recursive: true });
} catch {
  outputDir = join(SCRIPT_DIR, 'out');
  mkdirSync(outputDir, { recursive: true });
}
try {
  copyFileSync(postsPath, join(outputDir, 'POSTS.json'));
} catch (err) {
  fail(`POSTS.json could not be copied to ${outputDir}: ${(err as Error).message}`);
}

// FNV-1a 32-bit over the concatenated addresses: a small deterministic digest
// that changes if any address changes, so a reader can spot a swapped list at
// a glance. Pure arithmetic on the input bytes — same list, same digest.
function fnv1aHex(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i) & 0xff;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

// Deterministic summary: the count, then each address in file order with its
// parsed author and status id named on the following line, and finally the
// closing tally. Every post answers a different pool post (duplicates were
// rejected above), so the list length is also the count of distinct pool
// targets the entry covers.
const lines: string[] = [`posts: ${refs.length}`];
refs.forEach((ref, index) => {
  lines.push(ref.url);
  lines.push(`post ${index + 1}: @${ref.handle} ${ref.statusId}`);
});
lines.push(`pool targets: ${refs.length}`);
lines.push(`digest: ${fnv1aHex(refs.map((ref) => ref.url).join(''))}`);
process.stdout.write(lines.join('\n') + '\n');
