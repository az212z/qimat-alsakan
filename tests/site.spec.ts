import { test, expect } from "@playwright/test";

test.describe("قمة السكن للعقارات", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("RTL + lang + title", async ({ page }) => {
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page).toHaveTitle(/قمة السكن للعقارات/);
  });

  test("preloader disappears (content visible)", async ({ page }) => {
    const pre = page.locator("#preloader");
    await expect(pre).toBeHidden({ timeout: 4000 });
    await expect(page.locator("h1")).toBeVisible();
  });

  test("hero headline + CTAs present", async ({ page }) => {
    await expect(page.locator(".hero-title")).toContainText("قمّة السكن");
    await expect(page.locator(".hero-cta .btn-primary")).toBeVisible();
  });

  test("trust rating cites 4.8 Google", async ({ page }) => {
    await expect(page.locator(".trust")).toContainText("على خرائط قوقل");
    await expect(page.locator(".trust")).toContainText("171");
  });

  test("six service cards", async ({ page }) => {
    await expect(page.locator(".service-card")).toHaveCount(6);
  });

  test("four property type cards with 'عند الطلب'", async ({ page }) => {
    await expect(page.locator(".type-card")).toHaveCount(4);
    await expect(page.locator(".type-tag").first()).toHaveText("عند الطلب");
  });

  test("gallery has exactly 4 real images with alt", async ({ page }) => {
    const imgs = page.locator(".gallery-grid img");
    await expect(imgs).toHaveCount(4);
    const count = await imgs.count();
    for (let i = 0; i < count; i++) {
      await expect(imgs.nth(i)).toHaveAttribute("alt", /.+/);
      await expect(imgs.nth(i)).toHaveAttribute("width", /\d+/);
    }
  });

  test("no -webkit-text-stroke anywhere (client mandate)", async ({ page }) => {
    const violations = await page.evaluate(() => {
      let bad = 0;
      document.querySelectorAll("*").forEach((el) => {
        const s = getComputedStyle(el);
        const w = (s as any).webkitTextStrokeWidth || (s as any).WebkitTextStrokeWidth;
        if (w && w !== "0px" && w !== "") bad++;
      });
      return bad;
    });
    expect(violations).toBe(0);
  });

  test("mobile menu opens full-screen and closes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("#burger").click();
    const menu = page.locator("#mobile-menu");
    await expect(menu).toBeVisible();
    const box = await menu.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(380);
    await page.locator("#menu-close").click();
    await expect(menu).toBeHidden();
  });

  test("no horizontal scroll at 390px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("form validates then builds wa.me link", async ({ page, context }) => {
    await page.locator("#submit-btn").click();
    await expect(page.locator('.err[data-for="f-name"]')).not.toHaveText("");

    await page.fill("#f-name", "أحمد العتيبي");
    await page.fill("#f-phone", "0551234567");
    await page.selectOption("#f-type", "فلة");
    await page.fill("#f-city", "الرياض - الياسمين");

    const popupPromise = context.waitForEvent("page");
    await page.locator("#submit-btn").click();
    const popup = await popupPromise;
    expect(popup.url()).toContain("wa.me/966551009129");
  });

  test("floating FABs present", async ({ page }) => {
    await expect(page.locator(".fab-wa")).toBeVisible();
    await expect(page.locator(".fab-call")).toBeVisible();
    await expect(page.locator(".fab-map")).toBeVisible();
  });

  test("JSON-LD RealEstateAgent with 4.8 rating", async ({ page }) => {
    const ld = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(ld!);
    expect(data["@type"]).toBe("RealEstateAgent");
    expect(data.aggregateRating.ratingValue).toBe("4.8");
    expect(data.aggregateRating.reviewCount).toBe("171");
  });
});
