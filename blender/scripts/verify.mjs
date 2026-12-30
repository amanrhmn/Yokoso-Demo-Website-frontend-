import { createServer } from "vite";
import { chromium } from "@playwright/test";
import { statSync, writeFileSync } from "node:fs";
const [name = "restaurant-v3", view = "overview"] = process.argv.slice(2);
const version =
  name === "restaurant" ? "v1" : name.startsWith("restaurant-v3") ? "v3" : "v2";
const file =
  name === "restaurant"
    ? "public/models/restaurant.glb"
    : "blender/exports/" + name + ".glb";
const size = statSync(file).size;
const server = await createServer({
  configFile: false,
  define: {
    "process.env.NEXT_PUBLIC_FLOOR": JSON.stringify(version),
  },
  server: { host: "127.0.0.1", port: 5199 },
  optimizeDeps: {
    include: ["three", "three/addons/loaders/GLTFLoader.js", "zod"],
  },
});
await server.listen();
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1100, height: 860 } });
  await p.addInitScript((version) => {
    window.process = {
      env: { NEXT_PUBLIC_FLOOR: version, NODE_ENV: "production" },
    };
  }, version);
  p.on("pageerror", (e) => console.log(e.stack));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  await p.route("**/proof.html", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: '<body style="margin:0"><script type=module src="/blender/scripts/proof.js"></script>',
    }),
  );
  await p.goto(server.resolvedUrls.local[0] + "proof.html");
  await p.waitForFunction(() => !!window.verify);
  const report = await p.evaluate(
    (args) => window.verify(...args),
    ["/" + file, view],
  );
  report.bytes = size;
  console.log(report);
  writeFileSync(
    "blender/validation/" + name + ".json",
    JSON.stringify(report, null, 2),
  );
  await p.screenshot({ path: "blender/renders/" + name + "-" + view + ".png" });
} finally {
  await browser.close();
  await server.close();
}
