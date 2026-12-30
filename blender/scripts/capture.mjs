import { chromium } from "@playwright/test";
import sharp from "sharp";
import { writeFileSync } from "node:fs";
const [stage = "baseline", baseURL = "http://127.0.0.1:3100"] =
  process.argv.slice(2);
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      baseURL,
      viewport: { width, height: width === 390 ? 844 : 980 },
      reducedMotion: "reduce",
    });
    const path =
      "blender/" +
      (stage === "baseline" ? "baseline" : "renders") +
      "/" +
      stage +
      "-" +
      width;
    const log = [],
      errors = [],
      scripts = [];
    page.on("response", (r) => {
      log.push([r.status(), r.url()]);
      if (r.request().resourceType() === "script")
        scripts.push(r.text().catch(() => ""));
    });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    async function snap(name, el = page) {
      await page.waitForTimeout(600);
      const png = await el.screenshot({ path: path + "-" + name + ".png" });
      await sharp(png)
        .resize(Math.min(width, 650))
        .toFile(path + "-" + name + "-small.png");
    }
    await page.goto("/");
    await page.waitForSelector("input[type=date]");
    await snap("home");
    await page.locator(".poster").scrollIntoViewIfNeeded();
    await page.locator(".poster img").evaluate((i) => i.decode());
    await snap("preview");
    console.log(
      "Home",
      width,
      log.filter((x) => x[1].includes(".glb")),
      (await Promise.all(scripts)).some((s) => s.includes("WebGLRenderer")),
    );
    log.push(["tour"]);
    await page.locator(".poster img").click();
    await page.locator(".marker").first().waitFor({ timeout: 60000 });
    console.log(
      await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .filter((r) => r.name.includes(".glb"))
          .map((r) => [r.name, r.duration, performance.now() - r.startTime]),
      ),
    );
    await snap("tour");
    await page.getByRole("button", { name: /T04/ }).first().click();
    await snap("selected");
    console.log(errors);
    writeFileSync(path + ".json", JSON.stringify({ log, errors }, null, 2));
    await page.close();
  }
} finally {
  await browser.close();
}
