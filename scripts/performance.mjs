import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.goto(
    (process.env.BASE_URL || "http://localhost:3100") +
      "/floor-plan?mode=explore",
  );
  await page.locator(".marker").first().waitFor();
  await page.waitForTimeout(600);
  const rect = await page.locator("canvas").boundingBox();
  const marker = page.locator(".marker").first();
  const initial = await marker.boundingBox();
  await page.mouse.move(rect.x + 60, rect.y + 100);
  await page.mouse.down();
  const sample = page.evaluate(
    () =>
      new Promise((resolve) => {
        const canvas = document.querySelector("canvas"),
          gl = canvas.getContext("webgl2");
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        let count = 0;
        const start = performance.now();
        function tick(t) {
          count++;
          if (t - start < 3000) requestAnimationFrame(tick);
          else
            resolve({
              renderer: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
              animationFramesPerSecond: (count * 1000) / (t - start),
            });
        }
        requestAnimationFrame(tick);
      }),
  );
  const start = Date.now();
  while (Date.now() - start < 3100)
    await page.mouse.move(
      rect.x + 240 + 180 * Math.sin((Date.now() - start) / 700),
      rect.y + 100,
    );
  await page.mouse.up();
  console.log(browser.version(), await sample);
  console.log("initial and rotated", initial, await marker.boundingBox());
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await page.waitForTimeout(1600);
  console.log("reset", await marker.boundingBox());
} finally {
  await browser.close();
}
