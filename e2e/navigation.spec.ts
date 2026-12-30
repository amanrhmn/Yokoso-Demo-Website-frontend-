import { expect, test } from "@playwright/test";

test("Mobile menu fits Safari-sized viewports and restores keyboard focus", async ({
  page,
}) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Open navigation" });
  const menu = page.getByRole("dialog", { name: "Navigation" });
  for (const [width, height] of [
    [375, 559],
    [320, 480],
    [390, 844],
    [844, 390],
    [768, 1024],
  ]) {
    await page.setViewportSize({ width, height });
    await trigger.click();
    await expect(menu).toBeVisible();
    await expect(menu).toBeFocused();
    await expect(menu).toHaveCSS("background-image", /linear-gradient/);
    await expect(menu).toHaveCSS("border-radius", "0px");
    await expect(menu.locator("nav a")).toHaveCount(6);
    await expect(menu.locator("nav [aria-current]")).toHaveText("Home");
    const box = await menu.boundingBox();
    expect(box).toMatchObject({ x: 0, y: 0, width, height });
    expect(await menu.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
    const booking = menu.getByRole("link", { name: "Reserve a Table" });
    await booking.scrollIntoViewIfNeeded();
    await expect(booking).toBeInViewport({ ratio: 0.99 });
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
  await trigger.click();
  await menu.getByRole("button", { name: "Close navigation" }).click();
  await expect(menu).toBeHidden();
  await trigger.click();
  await menu.getByRole("link", { name: "Menu", exact: true }).click();
  await expect(page).toHaveURL(/\/menu$/);
  await expect(menu).toBeHidden();
});
