import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const base = process.env.STUDIO_URL ?? "http://127.0.0.1:44731";
const out = process.env.SHOTS ?? "/opt/cursor/artifacts";
const vars = Object.fromEntries(
  readFileSync(new URL("../../.dev.vars", import.meta.url), "utf8")
    .split("\n")
    .filter((line) => line.includes("=") && !line.startsWith("#"))
    .map((line) => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)]),
);
const password = vars.ADMIN_PASSWORD;
if (!password) throw new Error("ADMIN_PASSWORD missing from .dev.vars");

const pages = [
  ["home", "/"],
  ["workflows", "/workflows"],
  ["research", "/research"],
  ["strategy", "/strategy"],
  ["analytics", "/analytics"],
  ["trends", "/trends"],
  ["formats", "/formats"],
  ["skills", "/skills"],
  ["tips", "/tips"],
  ["chat", "/chat"],
];

const browser = await chromium.launch();
const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await desktop.newPage();
await page.goto(`${base}/login?next=%2F`, { waitUntil: "domcontentloaded" });
await page.screenshot({ path: `${out}/creatorgoblin-login.png` });
await page.getByLabel("Password").fill(password);
await page.getByRole("button", { name: "Log in" }).click();
await page.waitForSelector("[data-section='home']");

for (const [name, path] of pages) {
  await page.goto(`${base}${path}`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(`[data-section='${name === "home" ? "home" : name}']`);
  if (name === "analytics") {
    await page.getByLabel("Show sample").click();
    await page.getByText("Invented week").waitFor();
  }
  if (name === "chat") await page.frameLocator("iframe").locator("body").waitFor({ timeout: 15000 });
  await page.screenshot({ path: `${out}/creatorgoblin-${name}.png` });
}

const phone = await browser.newContext({ viewport: { width: 390, height: 844 } });
await phone.addCookies(await desktop.cookies());
const mobile = await phone.newPage();
await mobile.goto(`${base}/`, { waitUntil: "domcontentloaded" });
await mobile.waitForSelector("[data-section='home']");
await mobile.screenshot({ path: `${out}/creatorgoblin-home-mobile.png` });
await mobile.getByRole("button", { name: "Open navigation" }).click();
await mobile.getByRole("link", { name: "GoblinChat" }).waitFor();
await mobile.screenshot({ path: `${out}/creatorgoblin-nav-mobile.png` });

const formats = page;
await formats.goto(`${base}/formats`, { waitUntil: "domcontentloaded" });
const generate = await formats.getByRole("button", { name: /generate/i }).count();
if (generate !== 0) throw new Error("formats page offered to generate wording");
await formats.getByLabel("New piece").fill("Morning number");
await formats.getByRole("button", { name: "Open a blank" }).click();
await formats.getByPlaceholder("You write the opening line").fill("TJ's own line");
await formats.getByPlaceholder("You write the opening line").blur();
await formats.screenshot({ path: `${out}/creatorgoblin-formats-piece.png` });

await browser.close();
console.log("shots written to", out);
