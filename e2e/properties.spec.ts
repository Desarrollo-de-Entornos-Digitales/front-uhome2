import { expect, test } from "@playwright/test";

async function loginAsLandlord(page: Parameters<typeof test>[0]["page"]) {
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
}

test.describe("Landlord property flow", () => {
  test("landlord can create, edit and delete a property", async ({ page }) => {
    const timestamp = Date.now();
    const propertyName = `E2E Property ${timestamp}`;
    const updatedPropertyName = `E2E Updated Property ${timestamp}`;

    await loginAsLandlord(page);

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

    const propertyType = page.locator("#propertyTypeId");

    await expect(propertyType).toBeEnabled({
      timeout: 15_000,
    });

    await expect
      .poll(async () => {
        return propertyType.locator("option").count();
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

    const createdProperty = page.getByText(
      propertyName,
      {
        exact: true,
      },
    );

    await expect(createdProperty).toBeVisible({
      timeout: 15_000,
    });

    const propertyItem = createdProperty.locator(
      "xpath=ancestor::li",
    );

    await propertyItem
      .getByRole("link", {
        name: "Edit",
      })
      .click();

    await expect(page).toHaveURL(
      /\/properties\/\d+\/edit/,
      {
        timeout: 15_000,
      },
    );

    const nameInput = page.locator(
      'input[name="name"]',
    );

    await nameInput.fill(updatedPropertyName);

    await page
      .getByRole("button", {
        name: "Save changes",
      })
      .click();

    await expect(page).toHaveURL(/\/my-properties/, {
      timeout: 15_000,
    });

    const updatedProperty = page.getByText(
      updatedPropertyName,
      {
        exact: true,
      },
    );

    await expect(updatedProperty).toBeVisible({
      timeout: 15_000,
    });

    const updatedPropertyItem = updatedProperty.locator(
      "xpath=ancestor::li",
    );

    await updatedPropertyItem
      .getByRole("button", {
        name: "Delete",
      })
      .click();

    await expect(
      page.getByRole("alertdialog"),
    ).toBeVisible();

    await page
      .getByRole("button", {
        name: "Delete property",
      })
      .click();

    await expect(
      page.getByText(updatedPropertyName, {
        exact: true,
      }),
    ).not.toBeVisible({
      timeout: 15_000,
    });
  });

  test("property form blocks invalid submissions", async ({ page }) => {
    await loginAsLandlord(page);

    await page.goto("/properties/new");

    await page
      .getByRole("button", {
        name: "Create property",
      })
      .click();

    await expect(page).toHaveURL(/\/properties\/new$/);

    await expect(
      page.getByText("Property name is required."),
    ).toBeVisible();

    await expect(
      page.getByText("Description is required."),
    ).toBeVisible();

    await expect(
      page.getByText("Address is required."),
    ).toBeVisible();

    await expect(
      page.getByText("Property type is required."),
    ).toBeVisible();

    await expect(
      page.getByText("Enter a valid price greater than 0."),
    ).toBeVisible();

    await expect(
      page.getByText("Enter a valid distance."),
    ).toBeVisible();
  });
});