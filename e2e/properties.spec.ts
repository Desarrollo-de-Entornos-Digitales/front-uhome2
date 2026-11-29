import { expect, test } from "@playwright/test";

test.describe("Landlord property flow", () => {
  test("landlord can create a property", async ({ page }) => {
    const timestamp = Date.now();
    const propertyName = `E2E Property ${timestamp}`;

    await page.goto("/login");

    await page
      .locator('input[name="email"]')
      .fill("carlos.mendoza@uhome.com");

    await page
      .locator('input[name="password"]')
      .fill("Uhome1234");

    await page
      .getByRole("button", {
        name: "Log in",
      })
      .click();

    await expect(page).toHaveURL(/\/my-properties/, {
      timeout: 15_000,
    });

    await page.goto("/properties/new");

    await page
      .locator('input[name="name"]')
      .fill(propertyName);

    await page
      .locator('input[name="address"]')
      .fill("123 E2E Test Street");

    await page
      .locator('input[name="price"]')
      .fill("1200000");

    await page
      .locator('input[name="distanceToCampus"]')
      .fill("800");

    await page
      .locator('input[name="latitude"]')
      .fill("3.4516");

    await page
      .locator('input[name="longitude"]')
      .fill("-76.5320");

    await page
      .locator('input[name="characteristics"]')
      .fill("Furnished, balcony");

    await page
      .locator("#description")
      .fill(
        "Property created automatically by the UHome E2E test.",
      );

    await page
      .locator("#contractConditions")
      .fill("Minimum stay of six months.");

    const propertyType =
      page.locator("#propertyTypeId");

    await expect(propertyType).toBeEnabled({
      timeout: 15_000,
    });

    await expect
      .poll(async () => {
        return propertyType
          .locator("option")
          .count();
      })
      .toBeGreaterThan(1);

    await propertyType.selectOption({
      index: 1,
    });

    await page
      .getByRole("button", {
        name: "Create property",
      })
      .click();

    await expect(page).toHaveURL(/\/my-properties/, {
      timeout: 15_000,
    });

    await expect(
      page.getByText(propertyName, {
        exact: true,
      }),
    ).toBeVisible({
      timeout: 15_000,
    });
  });
});