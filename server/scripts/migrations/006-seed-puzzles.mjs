#!/usr/bin/env node
/**
 * 006 — Seed the puzzles collection for MuleSoft Lab (beta).
 *
 *     npm -w dwcode-server run migrate:seed-puzzles -- --dry-run
 *     npm -w dwcode-server run migrate:seed-puzzles
 *
 * Idempotent: skips puzzles whose slug already exists.
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DRY_RUN = process.argv.includes("--dry-run");

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("MONGODB_URI is required");
  process.exit(1);
}

const puzzles = JSON.parse(readFileSync(join(__dirname, "data/seed-puzzles.json"), "utf8"));

await mongoose.connect(MONGODB_URI);
const db = mongoose.connection.db;
const col = db.collection("puzzles");

let inserted = 0;
let skipped = 0;

for (const p of puzzles) {
  const exists = await col.findOne({ slug: p.slug });
  if (exists) {
    console.log(`  skip  ${p.slug} (already exists)`);
    skipped++;
    continue;
  }
  if (DRY_RUN) {
    console.log(`  would insert  ${p.slug}  [${p.category}/${p.difficulty}]`);
    inserted++;
    continue;
  }
  await col.insertOne({ ...p, createdAt: new Date() });
  console.log(`  inserted  ${p.slug}  [${p.category}/${p.difficulty}]`);
  inserted++;
}

console.log(`\n${DRY_RUN ? "DRY RUN — " : ""}${inserted} inserted, ${skipped} skipped`);
await mongoose.disconnect();
