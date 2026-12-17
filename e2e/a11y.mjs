// Automated accessibility scan (axe-core, WCAG 2.2 AA rules) of the main pages, desktop and mobile.
//   node e2e/a11y.mjs   (app running on :3000)
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const axeSource = require("fs").readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const BASE = process.env.BASE_URL || "http://localhost:3000";
const PAGES = ["/", "/shop", "/shop?q=zzzz", "/product/glucometer-kit", "/product/amoxicillin-500", "/cart", "/login", "/register", "/faq", "/about", "/contact", "/delivery", "/prescriptions", "/privacy"];

const browser = await chromium.launch();
let total = 0;
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  for (const path of PAGES) {
    await page.goto(BASE + path, { waitUntil: "load" });
    await page.waitForTimeout(400);
    await page.addScriptTag({ content: axeSource });
    const res = await page.evaluate(() => window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] }));
    for (const v of res.violations) {
      total++;
      console.log(`${w}px ${path}  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length}) e.g. ${v.nodes[0].target.join(" ")}`);
    }
  }
  await page.close();
}
await browser.close();
console.log(total ? `\n${total} issue(s)` : "\nNo accessibility issues found");
process.exit(total ? 1 : 0);
