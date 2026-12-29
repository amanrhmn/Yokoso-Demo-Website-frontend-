import { test, expect, type Page } from "@playwright/test";
import { site } from "../src/data/site";
const book = "/floor-plan?mode=book&date=2099-01-16&time=19%3A00&guests=4";
const btn = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const select = (page: Page) =>
  page.getByRole("button", { name: /T04/ }).first().click();
test("H01 tour entries and home network", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/");
  await expect(page.locator("input[type=date]")).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
  expect(requests.filter((u) => /\.glb|three[._-]|scene_Room/.test(u))).toEqual(
    [],
  );
  for (const selector of [
    ".intro .btn",
    ".poster img",
    ".poster span",
    ".split .btn",
    "header nav a[href*=floor-plan]",
  ]) {
    await page.locator(selector).first().click();
    await expect(page).toHaveURL(/floor-plan\?mode=explore$/);
    await page.goto("/");
  }
});
test("H02 P01 Q02 Friday and orbit selection", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Date", { exact: true }).fill("2099-01-16");
  await expect(
    page.locator("select").first().locator("option").first(),
  ).toHaveAttribute("value", "14:00");
  await page.getByLabel("Time", { exact: true }).selectOption("19:00");
  await page.getByLabel("Guests", { exact: true }).selectOption("4");
  await btn(page, "Find a Table").click();
  await expect(page).toHaveURL(new RegExp("guests=4"));
  await expect(page.locator(".marker")).toHaveCount(9);
  await expect(page.locator(".marker").first()).toHaveAttribute(
    "aria-label",
    /Insufficient/,
  );
  await select(page);
  await btn(page, "Focus").click();
  await btn(page, "Zoom out").click();
  const rect = await page.locator("canvas").boundingBox();
  if (rect) {
    await page.mouse.move(rect.x + 50, rect.y + 60);
    await page.mouse.down();
    await page.mouse.move(rect.x + 205, rect.y + 110, { steps: 10 });
    await page.mouse.up();
  }
  await btn(page, "Reset").click();
  await expect(page.locator("aside")).toContainText("T04");
  await page.waitForTimeout(1600);
  await page.screenshot({
    caret: "initial",
    path: "docs/previews/floor.png",
    fullPage: true,
  });
  for (const mode of ["2D", "List"]) {
    await btn(page, mode).click();
    await expect(
      page.getByRole("button", { name: /T04/ }).first(),
    ).toHaveAttribute("aria-pressed", "true");
  }
  await page.getByRole("button", { name: /Edit/ }).click();
  await page.getByLabel("Guests", { exact: true }).selectOption("6");
  await btn(page, "Check availability").click();
  await expect(page.locator("main [role=alert]")).toContainText(
    "Insufficient capacity",
  );
});
async function finish(page: Page) {
  await select(page);
  await page.getByText("Continue reservation").click();
  await btn(page, "Review reservation").click();
  await expect(page.getByText("Enter your full name")).toBeVisible();
  await page.getByLabel("Full name").fill("PrivateTester");
  await page.getByLabel("Phone number").fill("12");
  await btn(page, "Review reservation").click();
  await expect(page.getByText(/Enter 7/)).toBeVisible();
  await page.getByLabel("Phone number").fill("+880 12345678");
  await btn(page, "Review reservation").click();
  await page.getByText("Edit details").click();
  await expect(page.getByLabel("Full name")).toHaveValue("PrivateTester");
  await btn(page, "Review reservation").click();
  await btn(page, "Create demo reservation").dblclick();
  await expect(
    page.getByText(/Your reservation has not been sent/),
  ).toBeVisible();
  await expect(page.getByText(/DEMO-/)).toBeVisible();
}
test("P02 R01 WebGL disabled, validation, privacy, locks and reset", async ({
  page,
}) => {
  const traces: string[] = [];
  page.on("request", (r) => traces.push(r.url(), r.postData() || ""));
  page.on("console", (m) => traces.push(m.text()));
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/floor-plan?mode=explore");
  await btn(page, "Use List").click();
  await select(page);
  await page.locator("aside button.btn").click();
  await btn(page, "Check availability").click();
  await btn(page, "List").click();
  await finish(page);
  traces.push(
    await page.evaluate(() =>
      JSON.stringify([localStorage, sessionStorage, location.href]),
    ),
  );
  expect(traces.join(" ")).not.toMatch(/PrivateTester|12345678/);
  await btn(page, "Start another demo").click();
  await btn(page, "Find a Table").click();
  await btn(page, "List").click();
  await expect(page.getByRole("button", { name: /T04/ })).toContainText(
    "Booked",
  );
  await page.getByRole("button", { name: /T03/ }).click();
  await page.getByText("Continue reservation").click();
  await page.getByLabel("Full name").fill("Another");
  await page.getByLabel("Phone number").fill("1234567");
  await btn(page, "Review reservation").click();
  await btn(page, "Create demo reservation").click();
  await btn(page, "Reset demo").click();
  await expect(page.locator("input[type=date]")).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem("yokosoLocks"))).toBe(
    "[]",
  );
});
test("P02 failed GLB offers retry and 2D", async ({ page }) => {
  await page.route("**/*.glb", (route) => route.abort());
  await page.goto(book);
  await btn(page, "Retry").click();
  await expect(page.locator(".marker")).toHaveCount(9);
  await btn(page, "2D").click();
  await select(page);
  await expect(page.locator("aside")).toContainText("Selected");
});
test("C01 content", async ({ page }) => {
  await page.goto("/menu");
  await btn(page, "Sushi").click();
  await page.getByRole("searchbox").fill("ramen");
  await expect(page.getByText(/No matches/)).toBeVisible();
  await btn(page, "Clear filters").click();
  const item = page.getByRole("button", { name: /Spider/ }).first();
  await item.click();
  await page.keyboard.press("Escape");
  await expect(item).toBeFocused();
  await page.goto("/gallery");
  await btn(page, "Window seating").click();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("dialog")).toContainText("Round tables");
  await page.keyboard.press("Escape");
  await page.goto("/contact");
  for (const href of [
    site.Facebook,
    site.Instagram,
    site.Directions,
    "tel:+8801841-965676",
  ])
    await expect(page.locator('main a[href="' + href + '"]')).toHaveCount(1);
});
test("Q01 six widths and mobile booking", async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 950 });
    for (const path of [
      "/",
      "/menu",
      "/gallery",
      "/about",
      "/contact",
      "/reservations",
      book,
    ]) {
      await page.goto(path);
      if (path === book) await btn(page, "2D").click();
      if (path === "/" || path === "/reservations")
        await expect(btn(page, "Find a Table")).toBeEnabled();
      if (path === "/menu" || path === "/gallery")
        await expect(btn(page, "All")).toBeVisible();
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          Array.from(document.images)
            .filter((img) => img.getBoundingClientRect().top < innerHeight)
            .map((img) => img.decode()),
        );
      });
      await page.waitForTimeout(150);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path + width,
      ).toBeLessThanOrEqual(width);
      if ([390, 1440].includes(width))
        await page.screenshot({
          caret: "initial",
          path:
            "docs/previews/" +
            (path === book ? "plan" : path.slice(1) || "home") +
            width +
            ".png",
        });
    }
  }
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(book);
  await expect(btn(page, "2D")).toHaveAttribute("aria-pressed", "true");
  await finish(page);
});

test.describe("Touch", () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  test("explore the room by touch and reserve", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Explore 3D Tour", { exact: true }).tap();
    await expect(page.locator(".marker")).toHaveCount(9);
    await page.getByRole("button", { name: /T04/ }).tap();
    await expect(page.locator("aside")).toContainText("T04");
    await page.locator("aside button.btn").tap();
    await btn(page, "Check availability").tap();
    await page.getByText("Continue reservation").tap();
    await page.getByLabel("Full name").fill("Example");
    await page.getByLabel("Phone number").fill("+880 12345678");
    await btn(page, "Review reservation").tap();
    await btn(page, "Create demo reservation").tap();
    await expect(
      page.getByText(/Your reservation has not been sent/),
    ).toBeVisible();
  });
});
