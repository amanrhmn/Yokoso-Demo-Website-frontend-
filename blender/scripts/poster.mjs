import { chromium } from "@playwright/test";
import sharp from "sharp";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3112";
assert(["localhost", "127.0.0.1"].includes(new URL(baseURL).hostname));
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 1800, height: 1250 },
    deviceScaleFactor: 1.5,
  });
  const request = page.waitForResponse(
    (r) => new URL(r.url()).pathname === "/models/restaurant-v2.glb",
  );
  await page.goto("/floor-plan?mode=explore");
  const response = await request;
  assert(
    (await response.body()).equals(
      readFileSync("blender/exports/restaurant-v2.glb"),
    ),
  );
  console.log(response.url());
  await page.locator(".marker").nth(8).waitFor();
  await page.addStyleTag({
    content:
      ".scene{background:#f5f1e9!important;width:1100px!important;height:850px!important}.scene button,.scene small{display:none!important}",
  });
  await page.waitForTimeout(1500);
  await page
    .locator(".scene")
    .screenshot({ path: "blender/renders/web-poster.png" });
  // Use the matching Cycles still for indirect light and grounded shadows.
  await sharp("blender/renders/architecture.png")
    .flatten({ background: "#f5f1e9" })
    .resize(1200, 850)
    .webp({ quality: 93 })
    .toFile("public/images/preview-v2.webp");
} finally {
  await browser.close();
}
