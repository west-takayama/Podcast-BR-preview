// Turns a Podcast-BR staging build into the time-limited verification page (A05-SHORT-R4).
// Usage: node stage/stage.mjs <build dir> <site dir> <expiry ISO> <source revision>
import { cpSync, readFileSync, rmSync, writeFileSync, copyFileSync } from "node:fs";
import { join } from "node:path";

const [build, site, expires, revision, label = ""] = process.argv.slice(2);
if (!build || !site || Number.isNaN(Date.parse(expires)) || !/^[0-9a-f]{40}$/.test(revision ?? "")) {
  throw new Error("Usage: stage.mjs <build> <site> <expiry ISO> <40-hex revision> [label]");
}
rmSync(site, { recursive: true, force: true });
cpSync(build, site, { recursive: true });
copyFileSync(new URL("./sw.js", import.meta.url), join(site, "sw.js"));
copyFileSync(new URL("./stopped/index.html", import.meta.url), join(site, "expired.html"));
// A mistyped path inside this site (e.g. text pasted after the URL) lands on the verification page.
copyFileSync(new URL("./404.html", import.meta.url), join(site, "404.html"));
writeFileSync(join(site, "robots.txt"), "User-agent: *\nDisallow: /\n");
writeFileSync(join(site, "preview-revision.txt"), `${label ? label + " " : ""}${revision}\n`);
const until = new Date(expires).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo", dateStyle: "short", timeStyle: "short" });
const head = `<meta name="robots" content="noindex,nofollow,noarchive">
    <script>if (Date.now() > ${Date.parse(expires)}) location.replace("expired.html");</script>`;
const banner = `<div role="note" style="background:#b00020;color:#fff;font:600 13px/1.4 system-ui,sans-serif;padding:6px 12px;padding-top:max(6px,env(safe-area-inset-top));text-align:center">検証環境 ${label}（版 ${revision.slice(0, 7)}・${until} まで）：合成素材のみ・保存先は検証用フォルダ・本番ではありません</div>`;
let html = readFileSync(join(site, "index.html"), "utf8");
if (!html.includes("<title>") || !html.includes("<body>")) throw new Error("index.html layout changed");
html = html.replace("<title>", `${head}\n    <title>【検証${label ? " " + label : ""}】`).replace("<body>", `<body>\n    ${banner}`);
writeFileSync(join(site, "index.html"), html);
console.log(`Staged ${revision.slice(0, 7)} until ${until} JST`);
