#!/usr/bin/env node
/**
 * Submit updated URLs to IndexNow (Bing, Yandex, DuckDuckGo, Naver, Seznam).
 *
 * Usage:
 *   node scripts/submit-indexnow.mjs                     # submit daily core URLs + latest Strands date
 *   node scripts/submit-indexnow.mjs /strands-hint-today /word-finder
 */

import fs from "node:fs";
import path from "node:path";

const SITE_HOST = "strandshint.app";
const SITE_URL = `https://${SITE_HOST}`;
const INDEXNOW_KEY =
  process.env.INDEXNOW_KEY || "e4f8a92c7b1d4e6f8a3c5d9b2e7f1a4c";
const KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

function getLatestStrandsDate() {
  try {
    const filePath = path.resolve(process.cwd(), "data/strands/puzzles.json");
    const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const puzzles = Array.isArray(raw) ? raw : raw.puzzles || [];
    const dates = puzzles
      .map((p) => p.printDate)
      .filter(Boolean)
      .sort();
    return dates[dates.length - 1] || null;
  } catch {
    return null;
  }
}

function normalizeUrl(input) {
  if (input.startsWith("http://") || input.startsWith("https://")) {
    return input;
  }
  const clean = input.startsWith("/") ? input : `/${input}`;
  return `${SITE_URL}${clean}`;
}

async function main() {
  const cliArgs = process.argv.slice(2).filter(Boolean);
  let urlList;

  if (cliArgs.length > 0) {
    urlList = Array.from(new Set(cliArgs.map(normalizeUrl)));
  } else {
    const latestDate = getLatestStrandsDate();
    const corePaths = [
      "/",
      "/strands-hint-today",
      "/strands-hint",
      "/strands-hint-yesterday",
      "/strands-statistics",
      "/strands-unlimited",
      "/connections-hint-today",
      "/connections-purple-group",
      "/wordle-hint-today",
      "/word-finder",
      "/wordle-solver",
      "/anagram-solver",
    ];
    if (latestDate) {
      corePaths.push(`/strands-hint/${latestDate}`);
    }
    urlList = Array.from(new Set(corePaths.map(normalizeUrl)));
  }

  const payload = {
    host: SITE_HOST,
    key: INDEXNOW_KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  console.log(`[indexnow] Submitting ${urlList.length} URLs to ${INDEXNOW_ENDPOINT}...`);
  const resp = await fetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  const body = await resp.text();
  if (resp.ok || resp.status === 202) {
    console.log(`[indexnow] Accepted (HTTP ${resp.status}):`, urlList.join(", "));
    return;
  }

  console.error(`[indexnow] Failed (HTTP ${resp.status}): ${body}`);
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(`[indexnow] Error: ${err.message}`);
  process.exitCode = 1;
});
