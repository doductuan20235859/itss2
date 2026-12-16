import { test, expect, type Page } from "@playwright/test";
import {
  symptoms,
  categories,
  causes,
  guides,
  repairs,
  questions,
} from "../src/data/knowledge";
import { demoPosts, demoComments, initialState } from "../src/data/community";

const storageKey = "xeoi.frontend.v1";
async function login(page: Page, moderator = false) {
  await page.goto("/login");
  await page
    .getByRole("button", {
      name: moderator
        ? "Dùng tài khoản kiểm duyệt"
        : "Dùng tài khoản sinh viên",
      exact: true,
    })
    .click();
  await expect(page).toHaveURL(moderator ? /\/moderation$/ : /\/profile$/);
}
async function logout(page: Page) {
  await page.goto("/profile");
  await page.getByRole("button", { name: "Đăng xuất", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
}

test("seed coverage and all cross-module references remain valid", () => {
  expect(categories).toHaveLength(6);
  expect(symptoms.length).toBeGreaterThanOrEqual(15);
  expect(causes.length).toBeGreaterThanOrEqual(40);
  expect(
    guides.reduce((sum, guide) => sum + guide.steps.length, 0),
  ).toBeGreaterThanOrEqual(30);
  expect(demoPosts.length).toBeGreaterThanOrEqual(15);
  expect(demoComments.length).toBeGreaterThanOrEqual(40);
  for (const symptom of symptoms) {
    expect(
      categories.some((category) => category.id === symptom.categoryId),
    ).toBeTruthy();
    for (const id of symptom.causeIds)
      expect(causes.some((cause) => cause.id === id)).toBeTruthy();
    for (const id of symptom.guideIds)
      expect(guides.some((guide) => guide.id === id)).toBeTruthy();
    for (const id of symptom.repairIds)
      expect(repairs.some((repair) => repair.id === id)).toBeTruthy();
    for (const id of symptom.questionIds)
      expect(questions.some((question) => question.id === id)).toBeTruthy();
  }
  for (const post of demoPosts)
    for (const id of post.symptomIds)
      expect(symptoms.some((symptom) => symptom.id === id)).toBeTruthy();
  for (const comment of demoComments)
    expect(demoPosts.some((post) => post.id === comment.postId)).toBeTruthy();
});

test("home, search without accents, real category filters, and desktop preview", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Hiểu xe hơn",
  );
  await page.screenshot({
    path: ".artifacts/home-desktop.png",
    fullPage: true,
  });
  await page
    .getByRole("textbox", { name: "Xe của bạn đang gặp vấn đề gì?" })
    .fill("khoi dong");
  await page.getByRole("button", { name: "Tra cứu ngay" }).click();
  await expect(page.locator(".symptom-card")).toHaveCount(2);
  await expect(
    page.locator(".symptom-card").filter({ hasText: "Xe khó khởi động" }),
  ).toHaveCount(1);
  await page.getByRole("button", { name: "Xóa bộ lọc", exact: true }).click();
  await page
    .getByRole("button", { name: "Lốp & bánh xe", exact: true })
    .click();
  await expect(page.locator(".symptom-card")).toHaveCount(3);
  await page
    .getByRole("combobox", { name: "Mức cảnh báo" })
    .selectOption("danger");
  await expect(page.locator(".symptom-card")).toHaveCount(1);
  await expect(page.locator(".symptom-card")).toContainText("Xe bị đảo");
  expect(errors).toEqual([]);
});

test("symptom tabs link to guides, costs and matching community stories", async ({
  page,
}) => {
  await page.goto("/symptoms/kho-khoi-dong");
  await page.getByRole("tab", { name: "Nguyên nhân", exact: true }).click();
  await expect(page.getByRole("heading", { name: /Ắc quy yếu/ })).toBeVisible();
  await page
    .getByRole("tab", { name: "Phương án & chi phí", exact: true })
    .click();
  await expect(page.getByRole("table")).toBeVisible();
  await expect(
    page.getByText(/Toàn bộ giá dưới đây là dữ liệu minh họa/),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Kinh nghiệm", exact: true }).click();
  await expect(page.locator(".post-card")).toHaveCount(2);
  await expect(page.locator(".post-card h3")).toContainText([
    "Một buổi sáng xe không nổ",
    "Xe khó nổ buổi sáng",
  ]);
  await page
    .getByRole("tab", { name: "Kiểm tra an toàn", exact: true })
    .click();
  await page
    .getByRole("link", { name: /Quan sát khi xe khó khởi động/ })
    .click();
  await expect(page).toHaveURL(/\/guides\/g01-engine$/);
  await page.locator(".checklist input").nth(0).check();
  await page.locator(".checklist input").nth(1).check();
  await expect(page.getByRole("status")).toContainText(
    "Bạn đã xem hết các bước",
  );
});

test("community filtering, sorting and pagination use actual data", async ({
  page,
}) => {
  await page.goto("/community");
  await expect(page.locator(".post-grid .post-card")).toHaveCount(6);
  await page.getByRole("button", { name: "Trang 2", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Trang 2", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await page
    .getByRole("combobox", { name: "Loại xe", exact: true })
    .selectOption("Xe côn tay");
  await page
    .getByRole("combobox", { name: "Khoảng chi phí", exact: true })
    .selectOption("high");
  await expect(page.locator(".post-card")).toHaveCount(2);
  await expect(page.locator(".post-card h3")).toContainText([
    "Thay bộ nhông xích",
    "Lần đầu nghe tiếng xích",
  ]);
  await page.getByRole("button", { name: "Xóa bộ lọc", exact: true }).click();
  await page
    .getByRole("combobox", { name: "Sắp xếp bài viết" })
    .selectOption("helpful");
  await expect(page).toHaveURL(/\/community\?sort=helpful$/);
  await expect(page.locator(".post-card").first()).toContainText(
    "Lốp sau cứ non hơi",
  );
});

test("returning visitors get new stories once and keep local changes", async ({
  page,
}) => {
  const previous = {
    ...initialState,
    version: 1,
    users: initialState.users.slice(0, 6),
    posts: initialState.posts.slice(0, 20).filter((post) => post.id !== "p01"),
    userId: "u1",
  };
  await page.addInitScript(
    ({ key, value }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value));
    },
    { key: storageKey, value: previous },
  );
  await page.goto("/community");
  await expect(page.locator(".results-meta strong")).toHaveText("35");
  await expect(page.locator(".post-card").first()).toContainText("Gia Hân");
  await page.evaluate((key) => {
    const saved = JSON.parse(localStorage.getItem(key)!);
    saved.posts = saved.posts.filter((post: { id: string }) => post.id !== "p22");
    localStorage.setItem(key, JSON.stringify(saved));
  }, storageKey);
  await page.reload();
  await expect(page.locator(".results-meta strong")).toHaveText("34");
  const stored = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    storageKey,
  );
  expect(stored.userId).toBe("u1");
  expect(stored.saved).toEqual(previous.saved);
  expect(stored.users).toHaveLength(initialState.users.length);
});

test("save requires demo sign-in and persists through reload", async ({
  page,
}) => {
  await page.goto("/symptoms/phanh-keu");
  await page.getByRole("button", { name: "Lưu nội dung", exact: true }).click();
  await expect(page).toHaveURL(/\/login\?next=/);
  await page
    .getByRole("button", { name: "Dùng tài khoản sinh viên", exact: true })
    .click();
  await expect(page).toHaveURL(/\/symptoms\/phanh-keu$/);
  await page.getByRole("button", { name: "Lưu nội dung", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Bỏ lưu nội dung", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Bỏ lưu nội dung", exact: true }),
  ).toBeVisible();
  await page.goto("/saved");
  await expect(page.locator(".symptom-card")).toHaveCount(2);
  await page
    .locator(".symptom-card")
    .filter({ hasText: "Phanh phát ra tiếng kêu" })
    .getByRole("button", { name: "Bỏ lưu nội dung" })
    .click();
  await expect(page.locator(".symptom-card")).toHaveCount(1);
});

test("incident create, edit, resolve and confirmed delete", async ({
  page,
}) => {
  await login(page);
  await page.goto("/incidents");
  await page
    .getByRole("button", { name: "Ghi nhận sự cố", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Tên sự cố").fill("Tiếng phanh sau buổi học chiều");
  await dialog
    .getByRole("checkbox", { name: "Phanh phát ra tiếng kêu", exact: true })
    .check();
  await dialog
    .getByLabel("Mô tả tình trạng")
    .fill("Phanh phát ra tiếng rít sau khi xe đi dưới mưa chiều nay.");
  await dialog
    .getByLabel("Hoàn cảnh xuất hiện")
    .fill("Sau cơn mưa, trước khi rời trường.");
  await dialog.getByRole("button", { name: "Lưu ghi chép" }).click();
  await expect(dialog).not.toBeVisible();
  await page
    .getByRole("link", { name: "Tiếng phanh sau buổi học chiều", exact: true })
    .click();
  await page.getByRole("button", { name: "Chỉnh sửa", exact: true }).click();
  await dialog
    .getByLabel("Ghi chú thêm")
    .fill("Hỏi về bề mặt phanh trước khi đồng ý xử lý.");
  await dialog.getByRole("button", { name: "Lưu ghi chép" }).click();
  await expect(
    page.getByText("Hỏi về bề mặt phanh trước khi đồng ý xử lý.", {
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Đánh dấu đã xử lý", exact: true })
    .click();
  await expect(page.locator(".status-label")).toHaveText("Đã xử lý");
  await page.getByRole("button", { name: "Xóa ghi chép", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Xóa ghi chép", exact: true })
    .click();
  await expect(page).toHaveURL(/\/incidents$/);
  await expect(
    page.getByRole("link", {
      name: "Tiếng phanh sau buổi học chiều",
      exact: true,
    }),
  ).toHaveCount(0);
});

test("post preview, moderation, comments, reply and reports", async ({
  page,
}) => {
  await login(page);
  await page.goto("/community/new");
  await page
    .getByLabel("Tiêu đề câu chuyện")
    .fill("Một lần xe khó đề trước giờ học của mình");
  await page
    .getByRole("checkbox", { name: "Xe khó khởi động", exact: true })
    .check();
  await page
    .getByLabel("Chuyện đã xảy ra như thế nào?")
    .fill(
      "Sáng nay mình quan sát thấy xe đề chậm sau hai ngày ở ký túc xá. Mình đã ghi lại thời điểm và trạng thái đèn.",
    );
  await page
    .getByLabel("Bạn đã xử lý ra sao?")
    .fill(
      "Mình dừng đề, ghi chép dấu hiệu và hỏi về việc kiểm tra nguồn điện trước khi quyết định.",
    );
  await page
    .getByLabel("Linh kiện được sửa hoặc thay")
    .fill("Chưa xác định, đang chờ kiểm tra.");
  await page
    .getByLabel("Bài học bạn mang theo")
    .fill(
      "Không kết luận lỗi từ một dấu hiệu; ghi rõ thời điểm và điều kiện để trao đổi.",
    );
  await page
    .getByRole("button", { name: "Xem trước bài viết", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText(
    "Một lần xe khó đề trước giờ học của mình",
  );
  await page.getByRole("button", { name: "Gửi bài chờ duyệt", exact: true }).click();
  await expect(page).toHaveURL(
    /\/community\/post-mot-lan-xe-kho-de-truoc-gio-hoc-cua-minh-/,
  );
  const postUrl = page.url();
  await expect(page.locator(".status-label").first()).toHaveText("Chờ duyệt");
  await logout(page);
  await login(page, true);
  const card = page
    .locator(".moderation-card")
    .filter({ hasText: "Một lần xe khó đề trước giờ học của mình" });
  await card.getByRole("button", { name: "Duyệt bài", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Xác nhận", exact: true })
    .click();
  await logout(page);
  await login(page);
  await page.goto(postUrl);
  await page
    .getByRole("textbox", { name: "Nội dung bình luận", exact: true })
    .fill("Mình bổ sung thêm ghi chép sau khi xe được kiểm tra.");
  await page
    .getByRole("button", { name: "Gửi bình luận", exact: true })
    .click();
  await expect(page.locator(".comment-content").first()).toContainText(
    "Mình bổ sung thêm ghi chép",
  );
  await page
    .getByRole("button", { name: "Trả lời", exact: true })
    .first()
    .click();
  await page
    .getByRole("textbox", { name: "Nội dung trả lời", exact: true })
    .fill("Thông tin đã được ghi lại trong sổ tay của mình.");
  await page.getByRole("button", { name: "Gửi trả lời", exact: true }).click();
  await expect(page.locator(".replies")).toContainText(
    "Thông tin đã được ghi lại",
  );
  await page
    .getByRole("button", { name: "Báo cáo bài viết", exact: true })
    .click();
  await page.getByRole("button", { name: "Gửi báo cáo", exact: true }).click();
  await page.reload();
  await expect(page.locator(".replies")).toContainText(
    "Thông tin đã được ghi lại",
  );
  await logout(page);
  await login(page, true);
  await page.getByRole("button", { name: /Báo cáo \(1\)/ }).click();
  await expect(page.locator(".moderation-card")).toContainText(
    "Một lần xe khó đề trước giờ học của mình",
  );
});

test("register and sign in to the same local account", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Tên hiển thị", { exact: true }).fill("Bạn Thử Nghiệm");
  await page
    .getByLabel("Email demo", { exact: true })
    .fill("banthu@example.com");
  await page.getByLabel("Mật khẩu demo", { exact: true }).fill("ThuNghiem123");
  await page
    .getByLabel("Nhập lại mật khẩu", { exact: true })
    .fill("ThuNghiem123");
  await page
    .getByRole("button", { name: "Tạo tài khoản demo", exact: true })
    .click();
  await expect(page).toHaveURL(/\/profile$/);
  await page
    .getByLabel("Chiếc xe của bạn", { exact: true })
    .fill("Chiếc xe thử nghiệm");
  await page
    .getByRole("button", { name: "Lưu thông tin", exact: true })
    .click();
  await logout(page);
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("banthu@example.com");
  await page.getByLabel("Mật khẩu demo", { exact: true }).fill("ThuNghiem123");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.locator(".profile-header")).toContainText(
    "Chiếc xe thử nghiệm",
  );
});

test("unified search, mobile navigation, overflow and screenshot", async ({
  page,
}) => {
  await page.goto("/search?q=ac%20quy");
  await expect(page.locator(".search-result").first()).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.screenshot({ path: ".artifacts/home-mobile.png", fullPage: true });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await page
    .getByRole("button", { name: "Mở menu điều hướng", exact: true })
    .click();
  await expect(page.locator(".sidebar")).toBeVisible();
  await page
    .getByRole("navigation", { name: "Điều hướng chính" })
    .getByRole("link", { name: "Cộng đồng", exact: true })
    .click();
  await expect(page).toHaveURL(/\/community$/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await page.goto("/symptoms/kho-khoi-dong");
  await page
    .getByRole("tab", { name: "Phương án & chi phí", exact: true })
    .click();
  await expect(page.getByRole("table")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await page.screenshot({
    path: ".artifacts/symptom-mobile.png",
    fullPage: true,
  });
});

test("editor validates required fields and accepts only supported small images", async ({
  page,
}) => {
  await login(page);
  await page.goto("/community/new");
  await page
    .getByRole("button", { name: "Xem trước bài viết", exact: true })
    .click();
  await expect(
    page.getByText("Tiêu đề cần ít nhất 10 ký tự.", { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const upload = page.getByLabel("Chọn ảnh minh họa", { exact: true });
  await upload.setInputFiles({
    name: "wrong.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from("<svg></svg>"),
  });
  await expect(
    page.getByText("Chọn ảnh JPG, PNG hoặc WebP.", { exact: true }),
  ).toBeVisible();
  await upload.setInputFiles({
    name: "large.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(1024 * 1024 + 1),
  });
  await expect(
    page.getByText("Ảnh tối đa 1 MB để phù hợp dung lượng bản demo.", {
      exact: true,
    }),
  ).toBeVisible();
  await upload.setInputFiles({
    name: "demo.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a7xQAAAAASUVORK5CYII=",
      "base64",
    ),
  });
  await expect(
    page.getByRole("img", { name: "Ảnh minh họa đã chọn", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Bỏ ảnh đã chọn", exact: true })
    .click();
  await expect(
    page.getByRole("img", { name: "Ảnh minh họa đã chọn", exact: true }),
  ).toHaveCount(0);
  await page.goto("/community/p01-kho-khoi-dong/edit");
  await page
    .getByLabel("Tiêu đề câu chuyện")
    .fill("Cập nhật câu chuyện mẫu về lần xe khó đề");
  await page
    .getByRole("button", { name: "Xem trước bài viết", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Gửi bài chờ duyệt", exact: true })
    .click();
  await expect(page).toHaveURL(/\/community\/p01-kho-khoi-dong$/);
  expect(
    await page.evaluate(
      (key) =>
        JSON.parse(localStorage.getItem(key)!).posts.find(
          (post: { id: string }) => post.id === "p01",
        ).demo,
      storageKey,
    ),
  ).toBeTruthy();
});

test("corrupt local data has a recoverable error and unknown symptom returns 404", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(
    (key) => localStorage.setItem(key, "invalid-json"),
    storageKey,
  );
  await page.reload();
  await expect(page.locator(".storage-alert")).toContainText(
    "Không đọc được dữ liệu đã lưu",
  );
  await login(page);
  await page
    .getByRole("button", { name: "Bản trải nghiệm", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Đặt lại bản demo", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Đặt lại dữ liệu", exact: true })
    .click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator(".storage-alert")).toHaveCount(0);
  const response = await page.goto("/symptoms/khong-ton-tai");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Hình như mình đi lạc một chút." }),
  ).toBeVisible();
});

test("URL filter sync, browser back preservation, and mobile typography floors", async ({
  page,
}) => {
  await page.goto("/symptoms");
  await page.getByRole("button", { name: "Lốp & bánh xe", exact: true }).click();
  await page
    .getByRole("combobox", { name: "Mức cảnh báo" })
    .selectOption("danger");
  await expect(page).toHaveURL(/\/symptoms\?category=tires&severity=danger$/);
  await page.getByRole("link", { name: /Xe bị đảo/ }).first().click();
  await expect(page).toHaveURL(/\/symptoms\/xe-bi-dao$/);
  await page.goBack();
  await expect(page).toHaveURL(/category=tires/);
  await expect(page).toHaveURL(/severity=danger/);
  await expect(page.locator(".symptom-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Xóa bộ lọc", exact: true }).click();
  await expect(page).toHaveURL(/\/symptoms$/);

  await page.goto("/incidents?symptom=kho-khoi-dong");
  await page.getByRole("link", { name: "Đăng nhập demo" }).click();
  await page
    .getByRole("button", { name: "Dùng tài khoản sinh viên", exact: true })
    .click();
  await expect(page).toHaveURL(/\/incidents\?symptom=kho-khoi-dong$/);
  await expect(
    page.getByRole("dialog", { name: "Ghi lại một sự cố" }),
  ).toBeVisible();

  await page.goto("/search?q=phanh");
  await expect(
    page.getByRole("textbox", { name: "Tìm kiếm toàn bộ nội dung", exact: true }),
  ).toHaveValue("phanh");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const minHomeFont = await page.evaluate(() => {
    const selectors = [
      ".hero-copy > p",
      ".quick-card h3",
      ".quick-card > p",
      ".quick-card .status-badge",
      ".home-category h3",
      ".home-category p",
      ".hero-search input",
      ".topbar-search input",
    ];
    return Math.min(
      ...selectors.map((sel) => {
        const el = document.querySelector(sel);
        return el ? parseFloat(getComputedStyle(el).fontSize) : 0;
      }),
    );
  });
  expect(minHomeFont).toBeGreaterThanOrEqual(12);
  const mobileInputFont = await page.evaluate(() =>
    parseFloat(
      getComputedStyle(document.querySelector(".hero-search input")!).fontSize,
    ),
  );
  expect(mobileInputFont).toBeGreaterThanOrEqual(16);
});
