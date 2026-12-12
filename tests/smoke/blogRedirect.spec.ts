import { expect, test } from '@playwright/test';

for (const route of ['/blog', '/blog/page']) {
  test(`${route} lands on the first blog page`, async ({ page }) => {
    await page.goto(route);

    await expect(page).toHaveURL(/\/blog\/page\/1$/);
  });
}
