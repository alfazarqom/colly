import { test, expect } from "@playwright/test";
import previewUsers from "../test-data/preview-users.json" with { type: "json" };

const usersUrl = "https://raw.githubusercontent.com/alfazarqom/colly/refs/heads/main/users.json";

test("session and account survive a full browser reload on the preview origin", async ({ page }) => {
  let usersFetchCount = 0;
  await page.route(usersUrl, async route => {
    usersFetchCount += 1;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(previewUsers)
    });
  });

  await page.goto("/");
  await page.locator("#splashMasukBtn").click();
  await page.locator("#phoneInput").fill("811111111111");
  await page.locator('button[form="loginForm"]').click();

  await expect(page.locator("#AppScreen")).toBeVisible();
  await expect(page.locator("#DashboardPage")).toBeVisible();

  const beforeReload = await page.evaluate(() => ({
    session: JSON.parse(localStorage.getItem("cairinaja_session") || "null"),
    users: JSON.parse(localStorage.getItem("cairinaja_local_users") || '{"users":[]}').users
  }));
  expect(beforeReload.session.phone).toBe("6281111111111");
  expect(beforeReload.users).toHaveLength(1);
  expect(beforeReload.users[0].phone).toBe("6281111111111");

  await page.reload();

  await expect(page.locator("#AppScreen")).toBeVisible();
  await expect(page.locator("#DashboardPage")).toBeVisible();
  await expect(page.locator("#LoginScreen")).toBeHidden();

  const afterReload = await page.evaluate(() => ({
    session: JSON.parse(localStorage.getItem("cairinaja_session") || "null"),
    users: JSON.parse(localStorage.getItem("cairinaja_local_users") || '{"users":[]}').users
  }));
  expect(afterReload.session.phone).toBe("6281111111111");
  expect(afterReload.users[0].profile.name).toBe("Colly CI Preview");
  expect(usersFetchCount).toBe(1);
});
