import { expect, test } from "@playwright/test";

test("Study-InternPilot end-to-end smoke flow", async ({ page }) => {
  // 1. Landing page renders & interactive slider responds
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /actually match YOU/i })).toBeVisible();
  const slider = page.locator("#demo-semantic-slider");
  await slider.fill("95");

  // 2. Demo Student sign-in -> Dashboard
  await page.goto("/login");
  await page.getByRole("button", { name: "Demo Student" }).click();
  await page.waitForURL("**/dashboard");
  await expect(page.getByText(/live internships match you/i)).toBeVisible();
  await expect(page.getByText("Top picks for you")).toBeVisible();

  // 3. Explore all page & filter
  await page.goto("/explore");
  await expect(page.getByRole("heading", { name: "Explore internships" })).toBeVisible();

  // 4. Internship Detail -> Why this match
  const firstWhy = page.getByRole("link", { name: "Why?" }).first();
  await firstWhy.click();
  await page.waitForURL("**/internships/**");
  await expect(page.getByText("Why this match")).toBeVisible();
  await expect(page.getByRole("button", { name: /Apply on official site/i })).toBeVisible();

  // 5. Application Tracker & Saved/Alerts pages load cleanly
  await page.goto("/tracker");
  await expect(page.getByRole("heading", { name: "Application Tracker" })).toBeVisible();

  await page.goto("/saved");
  await expect(page.getByRole("heading", { name: /Saved Internships/i })).toBeVisible();

  await page.goto("/companies");
  await expect(page.getByRole("heading", { name: /Verified Official Companies/i })).toBeVisible();
});
