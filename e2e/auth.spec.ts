import { expect, test } from "@playwright/test";

test.describe("Authentication flow", () => {
  test("registers a user and logs in", async ({ page }) => {
    const timestamp = Date.now();
    const email = `e2e.student.${timestamp}@example.com`;
    const password = "Test1234!";
    const fullName = `E2E User ${timestamp}`;
    const username = `e2euser${timestamp}`;

    await page.goto("/register");

    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.locator('input[name="fullName"]').fill(fullName);
    await page.locator('input[name="username"]').fill(username);

    await page.getByRole("button", {
      name: "Sign up",
    }).click();

    const formError = page.locator('p[role="alert"]');

    await expect
      .poll(
        async () => {
          const reachedLogin =
            new URL(page.url()).pathname === "/login";

          const hasError =
            await formError.isVisible().catch(() => false);

          return reachedLogin || hasError;
        },
        {
          timeout: 15_000,
        },
      )
      .toBe(true);

    if (new URL(page.url()).pathname !== "/login") {
      const message =
        (await formError.textContent())?.trim() ||
        "Unknown registration error";

      throw new Error(
        `Registration failed: ${message}`,
      );
    }

    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);

    await page.getByRole("button", {
      name: "Log in",
    }).click();

    await expect(page).toHaveURL(/\/properties/, {
      timeout: 15_000,
    });
  });
});