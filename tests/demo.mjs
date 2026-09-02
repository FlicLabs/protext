// The browser SDK end to end on /demo: sign in → consent → back → fields filled.
import { chromium } from "playwright";
import assert from "node:assert/strict";
const BASE = process.env.BASE ?? "http://localhost:3100";
const h = "s" + Date.now().toString(36);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
await page.goto(`${BASE}/claim?handle=${h}`); await page.waitForLoadState("networkidle");
await page.fill("#name", "Demo Person"); await page.fill("#email", `${h}@example.test`); await page.fill("#password", "correct horse battery");
await page.click("button[type=submit]"); await page.waitForURL(/\/me/); await page.waitForLoadState("networkidle");
await page.selectOption("#kind", "work.building"); await page.fill("#value", "A form that fills itself"); await page.click("form:has(#kind) button[type=submit]"); await page.waitForSelector("text=Added.");
await page.goto(`${BASE}/demo`); await page.waitForLoadState("networkidle");
await page.screenshot({ path: "/tmp/shot-demo-before.png" });
await page.click("button.protext-btn");
await page.waitForSelector("text=Protext demo app wants your context");
await page.screenshot({ path: "/tmp/shot-consent.png", fullPage: true });
await page.click("button:has-text('Continue to')");
await page.waitForSelector("text=Filled");
await page.screenshot({ path: "/tmp/shot-demo-after.png", fullPage: true });
console.log(await page.textContent(".ok"));
const name = await page.inputValue("input[data-protext='identity.name']");
const building = await page.inputValue("textarea[data-protext='work.building']");
assert.equal(name, "Demo Person"); assert.equal(building, "A form that fills itself");
assert.equal(new URL(page.url()).searchParams.get("code"), null, "code stripped from URL");
await page.screenshot({ path: "/tmp/shot-demo-after.png", fullPage: true });
for (const [p, f] of [["/", "home"], ["/me", "me"], [`/${h}`, "profile"], ["/developers", "dev"], ["/spec", "spec"], ["/me/apps", "apps"]]) { await page.goto(BASE + p); await page.waitForLoadState("networkidle"); await page.screenshot({ path: `/tmp/shot-${f}.png`, fullPage: f !== "spec" }); }
await browser.close();
console.log("DEMO PASSED");
