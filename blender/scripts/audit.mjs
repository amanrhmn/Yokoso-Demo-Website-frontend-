import { chromium } from "@playwright/test";
import sharp from "sharp";
const tag = process.argv[2] || "v3";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const width of [1280, 390]) {
    const p = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 800 },
      reducedMotion: "reduce",
      hasTouch: width === 390,
    });
    p.on("pageerror", (e) => console.log(e.message));
    p.on("response", (r) => {
      if (r.url().includes(".glb") || r.status() >= 400)
        console.log(r.status(), r.url().split("?")[0]);
    });
    await p.goto(
      (process.env.BASE_URL || "http://127.0.0.1:3113") +
        "/floor-plan?mode=explore",
    );
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).click({ timeout: 18000 });
    async function capture(name) {
      await p.waitForTimeout(900);
      const path = "blender/renders/" + tag + "-" + width + "-" + name;
      const png = await p.locator(".scene").screenshot({ path: path + ".png" });
      await sharp(png)
        .resize(Math.min(width, 820))
        .toFile(path + ".jpg");
    }
    await p.locator(".marker").nth(8).waitFor();
    await capture("overview");
    if (width === 1280 && process.argv.includes("--poster")) {
      const style = await p.addStyleTag({
        content:
          "body *{visibility:hidden!important}.scene,.scene canvas{visibility:visible!important}.scene{border:0!important;border-radius:0!important;background:#f5f1e9!important;width:1100px!important;height:850px!important}",
      });
      await p.waitForTimeout(1200);
      await sharp(await p.locator(".scene canvas").screenshot())
        .extract({ left: 5, top: 5, width: 1090, height: 840 })
        .resize(1200, 850, { fit: "contain", background: "#f5f1e9" })
        .webp({ quality: 94 })
        .toFile("public/images/preview-v4.webp");
      await style.evaluate((el) => el.remove());
    }
    await click("T04 Unchecked");
    await click("View from T04");
    await click("Full screen");
    await capture("seat");
    await click("Overview");
    await click("Walk inside");
    await capture("walk");
    if (width === 1280) {
      await p.mouse.move(1070, 430);
      await p.mouse.down();
      await p.mouse.move(660, 410, { steps: 10 });
      await p.mouse.up();
      await capture("side");
      await click("Overview");
      await click("T09 Unchecked");
      await click("View from T09");
      await capture("group");
    }
    await p.close();
  }
} finally {
  await browser.close();
}
