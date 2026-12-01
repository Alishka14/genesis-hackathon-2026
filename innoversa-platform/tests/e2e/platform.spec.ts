import { expect, test, type Page } from "@playwright/test";

const CODE = "e2e-code";

async function login(page: Page) {
  await page.goto("/dashboard/login/");
  await page.getByLabel("Код доступа").fill(CODE);
  await page.getByRole("button", { name: "Войти" }).click();
  await expect(page).toHaveURL(/\/dashboard\/$/);
}

async function fillContact(page: Page, name: string, extra: { company?: string } = {}) {
  await page.getByLabel("Имя контактного лица *").fill(name);
  await page.getByLabel("Телефон *").fill("+7 700 111 22 33");
  if (extra.company) await page.getByLabel("Компания").fill(extra.company);
  await page.getByLabel(/Согласен/).check();
}

async function submitAndGetId(page: Page) {
  await page.getByRole("button", { name: "Отправить проектную заявку" }).click();
  const ok = page.getByTestId("lead-success");
  await expect(ok).toBeVisible();
  return (await ok.getByRole("heading").textContent())!.match(/INV-\d{8}-[0-9A-F]{6}/)![0];
}

test("1 & 13. product page opened directly has indexable HTML content and metadata", async ({ request }) => {
  const res = await request.get("/ru/products/politaks-99ep-2/");
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).toContain("<h1");
  expect(html).toContain("1 кг/м² при толщине 1 мм"); // technical data in server HTML
  expect(html).toContain("Источник технических данных");
  expect(html).toMatch(/<link rel="canonical" href="[^"]+\/ru\/products\/politaks-99ep-2\/"/);
  expect(html).toContain('hrefLang="kk-KZ"');
  expect(html).toContain("Стоимость рассчитывается индивидуально");
});

test("14. JSON-LD is valid JSON and contains no invented offers or ratings", async ({ page }) => {
  await page.goto("/ru/products/politaks-22ep-2s/");
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const data = blocks.flatMap((b) => [JSON.parse(b)].flat());
  const types = data.map((d) => d["@type"]);
  expect(types).toEqual(expect.arrayContaining(["Product", "BreadcrumbList", "Organization", "WebSite"]));
  const product = data.find((d) => d["@type"] === "Product");
  expect(product.sku).toBe("Политакс 22EP 2S");
  expect(product.offers).toBeUndefined();
  expect(product.aggregateRating).toBeUndefined();
  expect(product.review).toBeUndefined();
  await expect(page).toHaveTitle(/22EP 2S/);
  expect(await page.locator("h1").count()).toBe(1);
});

test("2. user finds a product in the catalog via search and filters", async ({ page }) => {
  await page.goto("/ru/catalog/");
  await page.getByRole("searchbox", { name: "Поиск" }).fill("цинк");
  await page.getByRole("button", { name: "Показать" }).click();
  await expect(page.getByTestId("result-count")).toHaveText("Найдено: 1");
  await page.getByRole("link", { name: /Цинковая краска/ }).click();
  await expect(page.locator("h1")).toContainText("44EP 2Zn");
  // Filter pages are noindex and canonicalise to the clean catalog URL.
  await page.goto("/ru/catalog/?surface=asphalt");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/ru\/catalog\/$/);
});

test("3, 4, 5, 6, 8. calculation → request with UTM → stored in dashboard with calculation and source", async ({ page }) => {
  await page.goto("/ru/?utm_source=google&utm_medium=cpc&utm_campaign=e2e-ogne&utm_term=огнезащита", { waitUntil: "networkidle" });
  await page.goto("/ru/calculator/?product=politaks-22ep-2s");
  await page.getByLabel("Площадь поверхности, м²").fill("1000");
  await page.getByLabel("Количество слоёв").fill("2");
  await page.getByLabel("Технологический запас, %").fill("10");
  await page.getByLabel("Город").fill("Астана");
  await page.getByRole("button", { name: "Рассчитать" }).click();
  await expect(page.getByTestId("calc-with-reserve")).toHaveText("880 кг");
  await expect(page.getByTestId("calc-packages")).toContainText("32 ×");
  await page.getByRole("button", { name: "Запросить коммерческое предложение" }).click();
  await expect(page).toHaveURL(/\/ru\/request\//);
  await expect(page.getByTestId("basket-calculations")).toContainText("880");
  await expect(page.getByLabel("Город объекта")).toHaveValue("Астана");
  await expect(page.getByLabel("Площадь поверхности, м²")).toHaveValue("1000");
  await fillContact(page, "E2E Расчёт", { company: "ТОО E2E" });
  const id = await submitAndGetId(page);

  await login(page);
  await page.goto(`/dashboard/leads/${id}/`);
  await expect(page.getByTestId("lead-calculations")).toContainText("1000 м² × 0.4 kg/м²");
  await expect(page.getByTestId("lead-calculations")).toContainText("с запасом 880 kg");
  await expect(page.getByText("Google Ads").first()).toBeVisible();
  await expect(page.getByText("e2e-ogne").first()).toBeVisible();
  await expect(page.getByText("Калькулятор расхода").first()).toBeVisible();
});

test("7. no source signal → Direct / Unknown", async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto("/ru/request/");
  await fillContact(page, "E2E Прямой");
  const id = await submitAndGetId(page);
  await login(page);
  await page.goto(`/dashboard/leads/${id}/`);
  await expect(page.locator("caption", { hasText: "Last touch" }).locator("xpath=..")).toContainText("Direct / Unknown");
  await expect(page.getByText("Недостаточно информации").first()).toBeVisible();
  await ctx.close();
});

test("9. owner changes lead status; history is recorded", async ({ page }) => {
  await login(page);
  await page.goto("/dashboard/leads/");
  await page.getByTestId("leads-table").getByRole("link").first().click();
  await page.getByTestId("status-select").selectOption("quote_preparing");
  await page.getByTestId("status-save").click();
  await expect(page.getByTestId("status-history")).toContainText("Подготовка КП");
});

test("10. invalid data is rejected (client and server)", async ({ page, request }) => {
  await page.goto("/ru/request/");
  await page.getByRole("button", { name: "Отправить проектную заявку" }).click();
  await expect(page.getByText("Укажите имя")).toBeVisible();
  await expect(page.getByText(/Укажите телефон/)).toBeVisible();
  await expect(page.getByText("Необходимо согласие на обработку данных")).toBeVisible();
  const res = await request.post("/api/leads/", { data: { contactName: "x", phone: "1", consent: false } });
  expect(res.status()).toBe(422);
  await page.goto("/ru/calculator/");
  await page.getByLabel("Площадь поверхности, м²").fill("-5");
  await page.getByRole("button", { name: "Рассчитать" }).click();
  await expect(page.locator("ul[role=alert]")).toContainText("Площадь должна быть больше 0");
});

test("11. navigation has no broken internal links", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const start of ["/ru/", "/ru/catalog/", "/ru/products/politaks-99ak-1/", "/ru/solutions/skladskie-kompleksy/", "/ru/knowledge/"]) {
    await page.goto(start);
    const hrefs = await page.$$eval("a[href^='/']", (as) => as.map((a) => a.getAttribute("href")!));
    hrefs.forEach((h) => seen.add(h.split("#")[0]));
  }
  for (const h of seen) {
    const res = await request.get(h, { maxRedirects: 2 });
    expect(res.status(), h).toBeLessThan(400);
  }
  expect(seen.size).toBeGreaterThan(40);
});

test("12. pages render on mobile without horizontal scroll @mobile", async ({ page }) => {
  for (const p of ["/ru/", "/ru/products/politaks-99ep-2/", "/ru/calculator/", "/ru/request/", "/ru/navigator/", "/ru/catalog/"]) {
    await page.goto(p);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, p).toBeLessThanOrEqual(0);
  }
  await page.goto("/ru/");
  await page.getByLabel("Меню").click();
  await expect(page.getByRole("navigation", { name: "Мобильная навигация" })).toBeVisible();
});

test("15. demo data is labelled as test data; demo is noindex", async ({ page, request }) => {
  const res = await request.get("/ru/");
  expect(res.headers()["x-robots-tag"]).toContain("noindex");
  await page.goto("/ru/");
  await expect(page.getByTestId("demo-banner")).toBeVisible();
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /");
  await login(page);
  await expect(page.getByText(/ТЕСТОВЫЕ ДАННЫЕ/)).toBeVisible();
  await page.goto("/dashboard/leads/?scope=demo");
  await expect(page.getByText("ТЕСТ").first()).toBeVisible();
});

test("dashboard requires authentication (server-side)", async ({ request }) => {
  const res = await request.get("/dashboard/", { maxRedirects: 0 });
  expect(res.status()).toBe(307);
  expect((await request.get("/api/dashboard/export/?format=csv")).status()).toBe(401);
  expect((await request.patch("/api/dashboard/leads/DEMO-0001/", { data: { status: "new" } })).status()).toBe(401);
});

test("navigator: insufficient data leads to consultation, not a recommendation", async ({ page }) => {
  await page.goto("/ru/navigator/");
  await page.getByText("Складской комплекс").click();
  await page.getByTestId("navigator-next").click();
  await page.getByText("Огнезащита", { exact: true }).click();
  await page.getByTestId("navigator-next").click();
  await page.getByText("Металл", { exact: true }).click();
  await page.getByText("Внутри помещения").click();
  await page.getByText("Не знаю", { exact: true }).click();
  await page.getByTestId("navigator-next").click();
  await expect(page.getByTestId("navigator-consult")).toBeVisible();
});

test("product → add to request; file upload validation; spec assistant draft", async ({ page }) => {
  await page.goto("/ru/products/politaks-33ep-2sv/");
  await page.getByTestId("add-to-request").click();
  await expect(page.getByTestId("basket-count")).toHaveText("1");
  await page.goto("/ru/request/");
  await expect(page.getByTestId("basket-materials")).toContainText("33EP 2СВ");
  await page.locator('input[type="file"]').setInputFiles([
    { name: "spec.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 demo") },
    { name: "fake.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a pdf") },
    { name: "virus.exe", mimeType: "application/octet-stream", buffer: Buffer.from("MZ") },
  ]);
  await expect(page.getByTestId("file-list")).toContainText("spec.pdf");
  await expect(page.getByTestId("file-list")).not.toContainText("fake.pdf");
  await expect(page.getByText(/содержимое не соответствует расширению/)).toBeVisible();
  await expect(page.getByText(/формат не поддерживается/)).toBeVisible();
  await page.getByRole("button", { name: "Удалить spec.pdf" }).click();
  await expect(page.getByTestId("file-list")).toHaveCount(0);

  await page.goto("/ru/specification-assistant/");
  await page.getByTestId("spec-analyze").click();
  await expect(page.getByTestId("spec-rows").locator("li")).toHaveCount(7);
  await expect(page.getByTestId("spec-rows")).toContainText("Совпадение по артикулу");
  await page.getByTestId("spec-draft").click();
  await expect(page.getByTestId("basket-materials")).toContainText("Грунтовка ГФ-021");
});
