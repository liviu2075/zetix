/* Phase 2 security/deployment configuration checks.
   Run with: node tests/check-security.js
   Verifies repository configuration only; production responses are checked separately. */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
let passed = 0;
let failed = 0;
function check(name, cond, detail) {
  if (cond) {
    passed++;
    console.log("  ok   " + name);
  } else {
    failed++;
    console.log("  FAIL " + name + (detail ? " :: " + detail : ""));
  }
}

function parseHeaders(text) {
  const blocks = [];
  let cur = null;
  let last = null;
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim() || raw.trim().startsWith("#")) continue;
    if (!/^\s/.test(raw)) {
      cur = { path: raw.trim(), headers: {} };
      blocks.push(cur);
      last = null;
    } else if (cur) {
      const m = raw.trim().match(/^([^:]+):\s*(.*)$/);
      if (m) {
        cur.headers[m[1].toLowerCase()] = m[2];
        last = m[1].toLowerCase();
      } else if (last) {
        cur.headers[last] += " " + raw.trim();
      }
    }
  }
  return blocks;
}

function mergedHeadersFor(blocks, p) {
  const out = {};
  for (const b of blocks) {
    if (b.path === "/*" || b.path === p) Object.assign(out, b.headers);
  }
  return out;
}

const headers = parseHeaders(read("_headers"));
const all = mergedHeadersFor(headers, "/");
const csp = all["content-security-policy"] || "";
const perm = all["permissions-policy"] || "";

console.log("\n[1] Security headers");
check("CSP present with default-src 'none'", /default-src 'none'/.test(csp), csp);
check("CSP scripts self-only, no inline event handlers", /script-src 'self'/.test(csp) && /script-src-attr 'none'/.test(csp) && !/unsafe-inline|unsafe-eval/.test(csp), csp);
check("CSP denies connections, objects, frames, media, workers, forms and framing", ["connect-src 'none'", "object-src 'none'", "media-src 'none'", "frame-src 'none'", "worker-src 'none'", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'"].every((x) => csp.includes(x)), csp);
check("CSP style hash matches 404.html inline style", (() => {
  const m = read("404.html").match(/<style>([\s\S]*?)<\/style>/);
  if (!m) return false;
  const h = crypto.createHash("sha256").update(m[1]).digest("base64");
  return csp.includes("'sha256-" + h + "'");
})(), csp);
check("X-Frame-Options DENY", all["x-frame-options"] === "DENY", all["x-frame-options"]);
check("HSTS long-lived", /^max-age=31536000$/.test(all["strict-transport-security"] || ""), all["strict-transport-security"]);
check("X-Content-Type-Options nosniff", all["x-content-type-options"] === "nosniff");
check("Referrer-Policy strict-origin-when-cross-origin", all["referrer-policy"] === "strict-origin-when-cross-origin");
check("Permissions-Policy keeps needed features disabled and adds unused sensors", ["camera=()", "microphone=()", "geolocation=()", "payment=()", "usb=()", "accelerometer=()", "gyroscope=()", "magnetometer=()", "fullscreen=()"].every((x) => perm.includes(x)), perm);
check("COOP/CORP and cross-domain policy set", all["cross-origin-opener-policy"] === "same-origin" && all["cross-origin-resource-policy"] === "same-origin" && all["x-permitted-cross-domain-policies"] === "none");

console.log("\n[2] Cache configuration and release consistency");
for (const p of ["/", "/index.html", "/css/*", "/js/*", "/assets/*"]) {
  const h = mergedHeadersFor(headers, p)["cache-control"] || "";
  check("revalidating cache policy for " + p, h === "public, max-age=0, must-revalidate", h);
}
check("404 path is not given a cacheable override", !headers.some((b) => b.path === "/404.html" && b.headers["cache-control"]));

const index = read("index.html");
const css = read("css/styles.css");
const assetRefs = [...index.matchAll(/(?:href|src)="((?:assets|css|js)\/[^"]+\.(?:css|js|svg|png|woff2))(?:\?[^"]*)?"/g)].map((m) => m[0]);
const assetUrls = [...index.matchAll(/(?:href|src)="((?:assets|css|js)\/[^"]+)"/g)].map((m) => m[1]);
const fontUrls = [...css.matchAll(/url\(([^)]+\.woff2[^)]*)\)/g)].map((m) => m[1]);
const tokenMatch = index.match(/href="css\/styles\.css\?v=([A-Za-z0-9._-]+)"/);
const releaseToken = tokenMatch && tokenMatch[1];
const tokenRe = releaseToken ? new RegExp("[?&]v=" + releaseToken.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?:&|$)") : null;
check("release version token declared on stylesheet", !!releaseToken, String(releaseToken));
check("HTML local assets found", assetRefs.length >= 6 && assetUrls.length === assetRefs.length, JSON.stringify(assetUrls));
check("all HTML local assets share release token ?v=" + releaseToken, assetUrls.length > 0 && assetUrls.every((u) => tokenRe && tokenRe.test(u)), JSON.stringify(assetUrls));
check("all CSS font URLs share release token ?v=" + releaseToken, fontUrls.length === 4 && fontUrls.every((u) => tokenRe && tokenRe.test(u)), JSON.stringify(fontUrls));
check("404 favicon URL shares release token ?v=" + releaseToken, !!releaseToken && read("404.html").includes("favicon.svg?v=" + releaseToken));

console.log("\n[3] Public boundary and external dependencies");
const redirects = read("_redirects");
const reportFiles = fs.readdirSync(ROOT).filter((f) => /^PHASE-\d+-REPORT\.md$/.test(f)).sort();
const devPaths = ["/tests/*", "/docs/*", "/README.md", ...reportFiles.map((f) => "/" + f), "/PROJECT-STATUS.md", "/FINAL-AUDIT-REPORT.md"];
check("phase reports discovered dynamically", reportFiles.length >= 1, JSON.stringify(reportFiles));
for (const src of devPaths) {
  check("_redirects hides development path " + src, new RegExp("^" + src.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s+/\\s+302\\s*$", "m").test(redirects));
}
for (const p of devPaths) {
  check("_headers adds noindex for " + p, mergedHeadersFor(headers, p)["x-robots-tag"] === "noindex");
}
const runtimeApis = ["js/main.js", "js/brief.js", "js/nav.js"].map((p) => read(p)).join("\n");
const resourceTags = [...index.matchAll(/<(script|link)\b([^>]*)>/gi)]
  .filter((m) => m[1].toLowerCase() === "script" || /\brel="(?:stylesheet|icon|apple-touch-icon|preload)"/i.test(m[2]))
  .map((m) => m[2]);
const externalResource = resourceTags.find((attrs) => {
  const u = (attrs.match(/\b(?:src|href)="([^"]+)"/i) || [])[1] || "";
  return /^https?:\/\//i.test(u) || u.startsWith("//");
});
check("no third-party runtime script/style/font references in index or CSS",
  !externalResource && !/url\(\s*["']?https?:\/\//i.test(css), externalResource);
check("no network-call APIs added to runtime JS", !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(runtimeApis));
check("no executable inline script or style attributes in index.html",
  [...index.matchAll(/<script\b([^>]*)>/gi)].every((m) => /\bsrc=/.test(m[1]) || /\btype="application\/ld\+json"/i.test(m[1])) && !/\sstyle="/i.test(index));
check("no secret-like material in tracked product files", !/(?:api[_-]?key|secret|token|password)\s*[:=]\s*["'][^"']+["']/i.test(index + css + runtimeApis));

console.log("\n" + (failed ? "FAILED " + failed + " / " + (passed + failed) : "ALL PASSED (" + passed + ")"));
if (failed) process.exit(1);
