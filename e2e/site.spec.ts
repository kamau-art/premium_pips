import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("homepage renders a unique accessible redesign with every core section", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Micro-reversals, fully automated." })).toBeVisible();
  await expect(page.getByRole("region", { name: "Live market prices" })).toBeVisible();
  await expect(page.locator("#how-it-works")).toBeVisible();
  await expect(page.locator("#features")).toBeVisible();
  await expect(page.locator("#strategy")).toBeVisible();
  await expect(page.locator("#pricing")).toBeVisible();
  await expect(page.locator("#download")).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test("checkout, guides, terms, and theme all work in a browser", async ({ page }) => {
  await page.goto("/checkout");
  await expect(page.getByRole("heading", { name: "Choose how to pay" })).toBeVisible();
  await page.goto("/sign-in-guide");
  await expect(page.getByRole("heading", { name: "Sign in your broker account in seven steps." })).toBeVisible();
  await page.goto("/settings-overview");
  await expect(page.getByRole("heading", { name: "Bot controls" })).toBeVisible();
  await page.goto("/terms");
  await expect(page.locator("#terms")).toBeVisible();
  await expect(page.locator("#privacy")).toBeVisible();

  await page.goto("/");
  const theme = page.getByRole("switch").first();
  await expect.poll(async () => theme.evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps")))).toBe(true);
  const initial = await theme.getAttribute("aria-checked");
  await theme.focus();
  await theme.press("Enter");
  expect(await theme.getAttribute("aria-checked")).not.toBe(initial);
});

test("mobile homepage and checkout have no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/", "/checkout", "/terms"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(1);
  }
});
