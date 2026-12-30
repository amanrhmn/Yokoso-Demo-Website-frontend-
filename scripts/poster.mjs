import { chromium } from "@playwright/test";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { floor } from "../src/data/site.ts";
if (floor.version !== 1)
  throw Error(
    "Legacy capture requires a v1 build and NEXT_PUBLIC_FLOOR=v1. Use npm run poster:v2 for Blender.",
  );
mkdirSync("blender/renders", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1800, height: 1250 },
    deviceScaleFactor: 1.5,
  });
  const legacy = page.waitForResponse(
    (r) => new URL(r.url()).pathname === floor.model,
  );
  await page.goto("http://localhost:3100/floor-plan?mode=explore");
  await legacy;
  await page.locator(".marker").first().waitFor({ timeout: 60000 });
  await page.addStyleTag({
    content:
      ".scene{background:#f5f1e9!important;width:980px!important;height:800px!important}.scene button,.scene small{display:none!important}",
  });
  await page.waitForTimeout(1800);
  const png = await page.locator(".scene").screenshot();
  await sharp(png)
    .trim({ threshold: 12 })
    .resize(1200)
    .webp({ quality: 94 })
    .toFile("blender/renders/legacy.webp");
} finally {
  await browser.close();
}
