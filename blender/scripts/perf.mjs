import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const reports = [];
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      hasTouch: width === 390,
    });
    await page.addInitScript(() => {
      window.counts = [];
      const gl = WebGL2RenderingContext.prototype;
      for (const k of [
        "drawElements",
        "drawElementsInstanced",
        "drawArrays",
        "drawArraysInstanced",
      ]) {
        const draw = gl[k];
        gl[k] = function (...a) {
          if (this.canvas.isConnected) window.calls = (window.calls || 0) + 1;
          return draw.apply(this, a);
        };
      }
      const tick = () => {
        window.counts.push(window.calls || 0);
        window.calls = 0;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await page.goto(
      (process.env.BASE_URL || "http://127.0.0.1:3113") +
        "/floor-plan?mode=explore",
    );
    await page.locator(".marker").first().waitFor({ timeout: 60000 });
    const ready = await page.evaluate(() => ({
      navigationToMarkersMs: performance.now(),
      model: performance
        .getEntriesByType("resource")
        .filter((r) => r.name.includes(".glb"))
        .map((r) => [r.name, r.duration]),
    }));
    await page.waitForTimeout(1400);
    const r = await page.locator("canvas").boundingBox();
    await page.mouse.move(r.x + 45, r.y + 65);
    await page.mouse.down();
    await page.evaluate(() => {
      window.counts = [];
      window.start = performance.now();
    });
    const start = Date.now();
    while (Date.now() - start < 4100)
      await page.mouse.move(
        r.x + 100 + 75 * Math.sin((Date.now() - start) / 530),
        r.y + 70,
      );
    const data = await page.evaluate(() => {
      const seconds = (performance.now() - window.start) / 1000;
      const gl = document.querySelector("canvas").getContext("webgl2");
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const frames = window.counts.filter((n) => n > 0).sort((a, b) => a - b);
      return {
        gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        seconds,
        rafHz: window.counts.length / seconds,
        drawnFramesPerSecond: frames.length / seconds,
        medianCalls: frames[Math.floor(frames.length / 2)],
      };
    });
    await page.mouse.up();
    reports.push({ chrome: browser.version(), width, ...ready, ...data });
    await page.close();
  }
  console.log(reports);
  writeFileSync(
    "blender/validation/perf-v3.json",
    JSON.stringify(reports, null, 2),
  );
} finally {
  await browser.close();
}
