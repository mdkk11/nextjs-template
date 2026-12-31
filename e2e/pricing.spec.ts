import { expect, test, type Page } from "@playwright/test";

async function showBreakdown(page: Page) {
  const mobile = page.getByRole("button", { name: "View breakdown" });
  if (await mobile.isVisible()) {
    await mobile.click();
    return page.getByRole("dialog");
  }
  return page.getByRole("complementary");
}

test("configures, shares and generates the same annual estimate", async ({
  page,
  context,
  isMobile,
}) => {
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  await page.goto("/");
  await page.getByRole("link", { name: "Try the pricing calculator" }).click();
  await expect(page).toHaveURL(/seats=5/);
  const input = page.getByRole("textbox", { name: "Team size" });
  await input.fill("12");
  const slider = page.getByRole("slider", { name: "Storage" });
  await slider.fill("400");
  await slider.press("ArrowRight");
  await page.getByRole("checkbox", { name: "Analytics" }).check();
  const monthlyTotal = page.getByRole("main").getByRole("strong");
  await expect(monthlyTotal).toBeVisible();
  await expect(monthlyTotal).toHaveText("$290");
  if (isMobile) await expect(monthlyTotal).toBeInViewport();
  await page.getByRole("button", { name: /Yearly/ }).click();
  await page.getByRole("button", { name: "Share link" }).click();
  await expect(page.getByRole("button", { name: "Link copied" })).toBeVisible();
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(url).toBe(page.url());
  expect(url).toContain("/example?plan=pro&billing=yearly&seats=12&storage=500&addons=analytics");
  await page.goto(url);
  await expect(input).toHaveValue("12");
  await expect(slider).toHaveValue("500");
  await expect(page.getByRole("checkbox", { name: "Analytics" })).toBeChecked();
  const summary = await showBreakdown(page);
  await expect(summary.getByText("$2,784", { exact: true })).toBeVisible();
  await expect(summary.getByText("−$696")).toBeVisible();
  await expect(summary.getByText("$232 / month equivalent")).toBeVisible();
  const result = page.waitForResponse((response) => response.url().endsWith("/api/estimates"));
  await summary.getByRole("button", { name: "Generate estimate" }).click();
  expect((await result).status()).toBe(200);
  const dialog = page.getByRole("dialog", { name: "Estimate generated" });
  await expect(dialog.getByText("$2,784")).toBeVisible();
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
  await expect(
    page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).resolves.toBe(true);
});

for (const { name, plan, seats, storageGb, total } of [
  { name: "Business", plan: "business", seats: 5, storageGb: 500, total: "$245" },
  { name: "Starter", plan: "starter", seats: 1, storageGb: 5, total: "$0" },
]) {
  test(`generates a monthly estimate after switching from Pro to ${name}`, async ({ page }) => {
    await page.goto("/example");
    await expect(page).toHaveURL(/plan=pro&billing=monthly&seats=5&storage=100$/);
    await page.getByRole("checkbox", { name: "Analytics" }).check();
    await page.getByRole("group", { name: "Plan" }).getByText(name, { exact: true }).click();
    await expect(page.getByRole("radio", { name })).toBeChecked();

    const summary = await showBreakdown(page);
    const result = page.waitForResponse("**/api/estimates");
    await summary.getByRole("button", { name: "Generate estimate" }).click();
    const response = await result;
    expect(response.status()).toBe(200);
    expect(response.request().postDataJSON()).toEqual({
      plan,
      billing: "monthly",
      seats,
      storageGb,
      addons: [],
    });
    const amount = page.getByRole("dialog", { name: "Estimate generated" }).getByRole("strong");
    await expect(amount).toHaveText(total);
    await expect(amount).toBeVisible();
  });
}

test("shows the server total when it differs from the local preview", async ({ page }) => {
  await page.route("**/api/estimates", async (route) => {
    await route.fulfill({
      json: {
        config: { plan: "pro", billing: "monthly", seats: 5, storageGb: 100, addons: [] },
        currency: "USD",
        price: {
          seatsCents: 10500,
          storageCents: 0,
          addonsCents: 0,
          monthlyCents: 10500,
          discountCents: 0,
          totalCents: 10500,
        },
      },
    });
  });
  await page.goto("/example");
  await expect(page).toHaveURL(/seats=5/);
  const summary = await showBreakdown(page);
  await expect(summary.getByRole("strong")).toHaveText("$100");
  await summary.getByRole("button", { name: "Generate estimate" }).click();
  const amount = page.getByRole("dialog", { name: "Estimate generated" }).getByRole("strong");
  await expect(amount).toHaveText("$105");
  await expect(amount).toBeVisible();
});

test("corrects shared values, preserves invalid input and restores browser history", async ({
  page,
}) => {
  await page.goto("/example?plan=pro&seats=30&storage=50&addons=audit");
  await expect(page.getByText(/adjusted the shared settings/)).toBeVisible();
  await expect(page).toHaveURL(/seats=20&storage=100$/);
  const input = page.getByRole("textbox", { name: "Team size" });
  await input.fill("21");
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  await expect(page.getByRole("button", { name: "Share link" })).toBeDisabled();
  await expect(page).toHaveURL(/seats=20/);
  await input.fill("9");
  await expect(page).toHaveURL(/seats=9/);
  await page.goto("/example?plan=business&seats=80&storage=500");
  await expect(input).toHaveValue("80");
  await page.goBack();
  await expect(input).toHaveValue("9");
  await page.goForward();
  await expect(input).toHaveValue("80");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(input).toHaveValue("5");
});

test("rejects malformed requests and client-supplied amounts", async ({ request }) => {
  const valid = {
    plan: "pro",
    seats: 12,
    storageGb: 500,
    billing: "yearly",
    addons: ["analytics"],
  };
  const invalidRequests = [
    "{",
    { ...valid, totalCents: 1 },
    { ...valid, seats: 21 },
    { ...valid, seats: "12" },
    { ...valid, addons: ["audit"] },
  ];
  await Promise.all(
    invalidRequests.map(async (data) => {
      const response = await request.post("/api/estimates", { data });
      expect(response.status()).toBe(400);
      expect(await response.json()).toEqual({ error: "invalid_configuration" });
    }),
  );
});

test("ignores a late response after closing and recovers from malformed JSON", async ({ page }) => {
  let attempt = 0;
  const { promise: gate, resolve: release } = Promise.withResolvers<void>();
  await page.route("**/api/estimates", async (route) => {
    attempt += 1;
    if (attempt === 1) await gate;
    if (attempt === 2) {
      await route.fulfill({ json: { totalCents: 0 } });
      return;
    }
    await route.continue();
  });
  await page.goto("/example");
  await expect(page).toHaveURL(/seats=5/);
  const summary = await showBreakdown(page);
  await summary.getByRole("button", { name: "Generate estimate" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Generating estimate…")).toBeVisible();
  await expect.poll(() => attempt).toBe(1);
  await dialog.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Add seat" }).click();
  const next = await showBreakdown(page);
  await next.getByRole("button", { name: "Generate estimate" }).click();
  await expect(dialog.getByRole("alert")).toContainText("unexpected response");
  release();
  await dialog.getByRole("button", { name: "Try again" }).click();
  await expect(dialog.getByText("Estimate generated")).toBeVisible();
  await expect(dialog.getByText("$120", { exact: true }).first()).toBeVisible();
});

test("restores edited settings after navigating home via Next links", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Try the pricing calculator" }).click();
  await expect(page).toHaveURL(/seats=5/);
  const seats = page.getByRole("textbox", { name: "Team size" });
  await seats.fill("12");
  const yearly = page.getByRole("button", { name: /Yearly/ });
  await yearly.click();
  const analytics = page.getByRole("checkbox", { name: "Analytics" });
  await analytics.check();
  const edited = "/example?plan=pro&billing=yearly&seats=12&storage=100&addons=analytics";
  await expect(page).toHaveURL(edited);
  await page.getByRole("link", { name: /Home|Frontend Template/ }).click();
  await expect(page).toHaveURL("/");
  await page.goBack();
  await expect(seats).toHaveValue("12");
  await expect(yearly).toHaveAttribute("aria-pressed", "true");
  await expect(analytics).toBeChecked();
  await expect(page).toHaveURL(edited);
  await seats.fill("13");
  await page.goForward();
  await expect(page).toHaveURL("/");
  await page.goBack();
  await expect(seats).toHaveValue("13");
  await expect(page).toHaveURL(edited.replace("seats=12", "seats=13"));
});

test("rejects a contradictory estimate and allows retrying the same settings", async ({ page }) => {
  await page.route(
    "**/api/estimates",
    async (route) => {
      await route.fulfill({
        json: {
          config: { plan: "pro", billing: "monthly", seats: 5, storageGb: 100, addons: [] },
          currency: "USD",
          price: {
            seatsCents: 10000,
            storageCents: 0,
            addonsCents: 0,
            monthlyCents: 10000,
            discountCents: 0,
            totalCents: 1,
          },
        },
      });
    },
    { times: 1 },
  );
  await page.goto("/example");
  await expect(page).toHaveURL(/seats=5/);
  const summary = await showBreakdown(page);
  await summary.getByRole("button", { name: "Generate estimate" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("alert")).toContainText("unexpected response");
  await expect(dialog.getByText("$0.01")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Try again" }).click();
  await expect(dialog.getByText("Estimate generated")).toBeVisible();
  await expect(dialog.getByText("$100", { exact: true }).first()).toBeVisible();
});
