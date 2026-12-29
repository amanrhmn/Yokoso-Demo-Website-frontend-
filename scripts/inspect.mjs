import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("pageerror", (e) => console.log(e.message.slice(0, 300)));
await page.goto("http://localhost:3100/" + (process.argv[2] || ""), {
  timeout: 90000,
});
await page.waitForTimeout(3500);
await page.screenshot({ path: "test-results/inspect.png" });
await browser.close();
