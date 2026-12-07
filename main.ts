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

const POST_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const MAX_POSTS = 4;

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
for (const entry of posts) {
  if (typeof entry !== 'string') {
    fail('every entry in "posts" must be a string');
  }
  if (!POST_URL.test(entry)) {
    fail(`not an X post address of the form https://x.com/<handle>/status/<id>: ${entry}`);
  }
  if (seen.has(entry)) {
    fail(`duplicate post address: ${entry}`);
  }
  seen.add(entry);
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

// Deterministic summary: the count, then the addresses in file order.
const lines: string[] = [`posts: ${posts.length}`];
for (const entry of posts as string[]) {
  lines.push(entry);
}
process.stdout.write(lines.join('\n') + '\n');
