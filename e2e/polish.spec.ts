import { test, expect } from "@playwright/test";

test("Seated and walking views keep the selected table", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/floor-plan?mode=explore");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(page.locator(".marker")).toHaveCount(9);
  await button("Hide table labels").click();
  await expect(page.locator(".marker")).toHaveCount(0);
  await button("Show table labels").click();
  await button("T04 Unchecked").click();
  await button("View from T04").click();
  await expect(page.locator(".insideHint")).toContainText("Central lounge");
  await button("Full screen").click();
  await expect(page.locator(".scene")).toHaveClass(/expanded/);
  await button("Overview").click();
  await button("Walk inside").click();
  await expect(button("Move forward")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".scene")).not.toHaveClass(/expanded/);
  await button("Overview").click();
  await expect(button("T04 Unchecked")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("aside")).toContainText("Table T04");
  expect(errors).toEqual([]);
});

test("Homepage dishes and gallery open the corresponding details", async ({
  page,
}) => {
  for (const selector of [
    ".featured .gridCards a",
    "section:not(.featured) .gridCards a",
  ]) {
    await page.goto("/");
    const first = page.locator(selector).first();
    const name = await first.locator("h3").innerText();
    await first.click();
    await expect(page.getByRole("dialog")).toContainText(name);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).not.toHaveURL(/item=/);
  }
});
