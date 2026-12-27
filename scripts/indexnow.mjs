#!/usr/bin/env node
/**
 * Submits every sitemap URL to IndexNow, which Bing, Yandex and Seznam share.
 * Run after a production deploy: `npm run indexnow`.
 *
 * The key is the name of a `.txt` file in `public/` whose contents are the same
 * string. Set `INDEXNOW_KEY` to override the discovered file.
 */

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const siteUrl = (
  process.env.BASE_URL ??
  process.env.SITE_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://www.velvetpixiecattery.com"
).replace(/\/$/, "");
const endpoint = process.env.INDEXNOW_ENDPOINT ?? "https://api.indexnow.org/indexnow";
const dryRun = process.argv.includes("--dry-run");

async function readKey() {
  if (process.env.INDEXNOW_KEY) return process.env.INDEXNOW_KEY;

  const publicDir = path.join(process.cwd(), "public");
  const files = await readdir(publicDir);
  for (const name of files) {
    if (!/^[a-f0-9]{8,128}\.txt$/i.test(name)) continue;
    const contents = (await readFile(path.join(publicDir, name), "utf8")).trim();
    if (`${contents}.txt`.toLowerCase() === name.toLowerCase()) return contents;
  }
  throw new Error("No IndexNow key file found in public/ — create one or set INDEXNOW_KEY.");
}

async function sitemapUrls() {
  const sitemap = `${siteUrl}/sitemap.xml`;
  const response = await fetch(sitemap);
  if (!response.ok) throw new Error(`Could not read ${sitemap} (HTTP ${response.status}).`);

  const xml = await response.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
  if (urls.length === 0) throw new Error(`${sitemap} contains no <loc> entries.`);
  return urls;
}

const key = await readKey();
const urlList = await sitemapUrls();

if (dryRun) {
  console.log(`IndexNow key: ${key}`);
  console.log(`Would submit ${urlList.length} URLs to ${endpoint}:`);
  for (const url of urlList) console.log(`  ${url}`);
  process.exit(0);
}

const response = await fetch(endpoint, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: new URL(siteUrl).host,
    key,
    keyLocation: `${siteUrl}/${key}.txt`,
    urlList,
  }),
});

if (!response.ok) {
  const body = await response.text();
  throw new Error(`IndexNow rejected the submission: HTTP ${response.status} ${body}`);
}

console.log(`Submitted ${urlList.length} URLs to IndexNow (HTTP ${response.status}).`);
