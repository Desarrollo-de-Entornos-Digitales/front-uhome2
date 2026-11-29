import { expect, test } from "@playwright/test";

test.describe("Role protection", () => {
  test("student cannot access landlord properties", async ({ page }) => {
    const timestamp = Date.now();
    const email = `e2e.role.${timestamp}@example.com`;
    const password = "Test1234!";
    const fullName = `Role Test ${timestamp}`;
    const username = `roletest${timestamp}`;

    await page.goto("/register");

    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.locator('input[name="fullName"]').fill(fullName);
    await page.locator('input[name="username"]').fill(username);

    await page.getByRole("button", {
      name: "Sign up",
    }).click();

    await expect(page).toHaveURL(/\/login$/, {
      timeout: 15_000,
    });

    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);

    await page.getByRole("button", {
      name: "Log in",
    }).click();

    await expect(page).toHaveURL(/\/properties/, {
      timeout: 15_000,
    });

    await page.goto("/my-properties");

    await expect(page).toHaveURL(/\/properties$/, {
      timeout: 15_000,
    });
  });

  test("unauthenticated user is redirected to login", async ({ page }) => {
    await page.goto("/my-properties");

    await expect(page).toHaveURL(/\/login$/, {
      timeout: 15_000,
    });
  });
});