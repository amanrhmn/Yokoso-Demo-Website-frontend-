import { expect, test } from "@playwright/test";
import { floor } from "../src/data/site";
test("Phone poster opens the room, sheet clears tools and keyboard selection persists", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const poster = page.locator(".poster img");
  await expect(poster).toHaveAttribute(
    "src",
    new RegExp(floor.preview.split("/").pop()!),
  );
  const download = page.waitForResponse((r) =>
    r.url().endsWith(floor.mobileModel ?? floor.model),
  );
  await poster.click();
  expect((await download).ok()).toBe(true);
  await expect(page).toHaveURL(/floor-plan\?mode=explore$/);
  const top = page.locator(".marker").nth(3);
  await expect(top).toBeVisible();
  for (const button of await page.locator(".tools button,.marker").all()) {
    const rect = (await button.boundingBox())!;
    expect(Math.min(rect.width, rect.height)).toBeGreaterThanOrEqual(44);
  }
  await top.focus();
  await page.keyboard.press("Enter");
  const sheet = page.locator("aside.sheet");
  await expect(sheet).toBeVisible();
  const controls = (await page.locator(".tools").boundingBox())!;
  expect(controls.y + controls.height).toBeLessThan(
    (await sheet.boundingBox())!.y,
  );
  await page.getByRole("button", { name: "Dismiss table" }).click();
  await page.getByRole("button", { name: "List", exact: true }).click();
  const item = page.locator(".rows button").nth(3);
  await expect(item).toHaveAttribute("aria-pressed", "true");
  await item.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(sheet).toContainText("Table T05");
});
test("GLB surface hit, pan, drag exclusion and undated visit", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const glb = page.waitForResponse((r) => r.url().endsWith(floor.model));
  await page.goto("/floor-plan?mode=explore");
  expect((await glb).ok()).toBeTruthy();
  const target = page.locator(".marker").nth(3);
  await expect(target).toHaveAttribute("aria-label", "T04 Unchecked");
  const canvas = page.locator(".scene canvas");
  const marker = async () => {
    const b = (await target.boundingBox())!;
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  };
  const initial = await marker();
  const rect = (await canvas.boundingBox())!;
  const zoom = Math.min(rect.width / 18.5, rect.height / 15.2);
  const x = initial.x + zoom * 0.22,
    y = initial.y + zoom * 0.85;
  await page.mouse.move(x, y);
  await expect(target).toHaveAttribute("data-hover", "true");
  await page.mouse.down();
  await page.mouse.move(x + 10, y + 2, { steps: 4 });
  await page.mouse.up();
  await expect(target).toHaveAttribute("aria-pressed", "false");
  await page.mouse.move(rect.x + 50, rect.y + 60);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(rect.x + 125, rect.y + 80, { steps: 5 });
  await page.mouse.up({ button: "right" });
  await expect
    .poll(async () => Math.abs((await marker()).x - initial.x))
    .toBeGreaterThan(15);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect
    .poll(async () => Math.abs((await marker()).x - initial.x))
    .toBeLessThan(2);
  await page.mouse.click(x, y);
  await expect(page.locator("aside")).toContainText("Table T04");
  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect
    .poll(async () => Math.abs((await marker()).x - initial.x))
    .toBeGreaterThan(10);
  await page.getByRole("button", { name: "Focus", exact: true }).click();
  await expect
    .poll(async () => Math.abs((await marker()).x - rect.x - rect.width / 2))
    .toBeLessThan(2);
  await page.screenshot({ path: "blender/renders/focus.png" });
  expect(errors).toEqual([]);
});
test("Reject closed Friday slot, then show fixtures", async ({ page }) => {
  const route = "/floor-plan?mode=book&date=2099-01-16&guests=4&time=";
  await page.goto(route + "13%3A30");
  await expect(
    page.getByRole("alert").filter({ hasText: "valid future" }),
  ).toBeVisible();
  await page.goto(route + "19%3A00");
  await page.getByRole("button", { name: "List", exact: true }).click();
  for (const id of ["T02", "T05", "T07"])
    await expect(
      page.locator(".rows button").filter({ hasText: id }),
    ).toContainText(id === "T07" ? "Unavailable" : "Booked");
});
