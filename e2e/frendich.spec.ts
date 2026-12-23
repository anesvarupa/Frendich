import { config } from "dotenv";
import { expect, test } from "@playwright/test";
import { inArray } from "drizzle-orm";
import { createDb } from "../src/db";
import { user as userTable } from "../src/db/schema";

config({ path: ".env.local" });
config({ path: ".env" });

const createdEmails: string[] = [];

const RESPONSIVE_VIEWPORTS = [
  { name: "narrow-320", width: 320, height: 680 },
  { name: "small-360", width: 360, height: 740 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1440", width: 1440, height: 900 },
] as const;

test.afterAll(async () => {
  if (createdEmails.length === 0 || !process.env.DATABASE_URL) {
    return;
  }
  const db = createDb(process.env.DATABASE_URL);
  await db.delete(userTable).where(inArray(userTable.email, createdEmails));
});

test("unauthenticated visitors redirect to sign-in and invalid forms show Figma errors", async ({
  page,
}) => {
  await page.goto("/today");
  await expect(page).toHaveURL(/\/sign-in/);
  await expect(
    page.getByRole("heading", { name: "Welcome back." })
  ).toBeVisible();

  await page.getByLabel("Email address").fill("nobody@frendich.test");
  await page.getByLabel("Password").fill("wrongpassword");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page.getByText("Couldn't sign you in")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Try again" })
  ).toBeVisible();

  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page).toHaveURL(/\/register/);

  await page.locator("#register-name").fill("Harun Bilić");
  await page.locator("#register-email").fill("harun@");
  await page.locator("#register-password").fill("1234");
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page.getByText("Enter a complete email address.")).toBeVisible();
  await expect(page.getByText("Use at least 8 characters.")).toBeVisible();
});

test("full two-user Frendich circle journey, profile edit, keyboard focus, and responsive layout", async ({
  browser,
}) => {
  const runId = Date.now();
  const emailA = `e2e-harun-${runId}@frendich.test`;
  const emailB = `e2e-lejla-${runId}@frendich.test`;
  const password = "e2e-password-1234";
  createdEmails.push(emailA, emailB);

  const contextA = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const contextB = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();

  try {
    // 1. User A signs up and receives a permanent FR-XXXXXX Friend ID
    await pageA.goto("/register");
    await pageA.getByLabel("Display name").fill("Harun Bilić");
    await pageA.getByLabel("Email address").fill(emailA);
    await pageA.getByLabel("Password").fill(password);
    await pageA.getByRole("button", { name: "Create account" }).click();

    await expect(pageA).toHaveURL(/\/welcome/);
    await expect(
      pageA.getByRole("heading", { name: "Welcome, Harun." })
    ).toBeVisible();

    const codeMatch = (await pageA.locator("body").innerText()).match(
      /FR-[A-Z0-9]{6}/
    );
    expect(codeMatch).not.toBeNull();
    const harunCode = codeMatch![0];

    // 2. User A visits Today, checks empty/over-limit validation, and shares an answer
    await pageA.getByRole("link", { name: "Go to Today" }).click();
    await expect(pageA).toHaveURL(/\/today/);
    await expect(pageA.getByText("No friends yet.")).toBeVisible();

    await pageA.getByRole("link", { name: "Write an answer" }).click();
    await expect(pageA).toHaveURL(/\/today\/write/);

    await pageA.getByRole("button", { name: "Share answer" }).click();
    await expect(
      pageA.getByText("Write an answer before sharing.")
    ).toBeVisible();

    const answerText =
      "Kafa pored Miljacke sa prijateljima, pa duga šetnja bez žurbe.";
    await pageA.getByLabel("Answer").fill(answerText);
    await pageA.getByRole("button", { name: "Share answer" }).click();

    await expect(pageA).toHaveURL(/\/today\/shared/);
    await expect(pageA.getByText("Shared with your friends")).toBeVisible();
    await expect(pageA.getByRole("article").getByText(answerText)).toBeVisible();

    // 3. User B signs up, tests Find-a-friend error + exact match, and sends request
    await pageB.goto("/register");
    await pageB.getByLabel("Display name").fill("Lejla Hadžić");
    await pageB.getByLabel("Email address").fill(emailB);
    await pageB.getByLabel("Password").fill(password);
    await pageB.getByRole("button", { name: "Create account" }).click();
    await expect(pageB).toHaveURL(/\/welcome/);

    await pageB.goto("/friends/find");
    await pageB.getByLabel("Friend ID").fill("FR-8P4");
    await pageB.getByRole("button", { name: "Find friend" }).click();
    await expect(
      pageB.getByText("Use FR- followed by all six characters.")
    ).toBeVisible();

    await pageB.getByLabel("Friend ID").fill(harunCode);
    await pageB.getByRole("button", { name: "Try another ID" }).click();
    await expect(pageB.getByText("Exact match")).toBeVisible();
    await expect(pageB.getByText("Harun Bilić")).toBeVisible();

    await pageB.getByRole("button", { name: "Send friend request" }).click();
    await expect(pageB.getByText("Request sent")).toBeVisible();

    // Privacy check: User B must NOT see User A's answer before acceptance
    await pageB.goto("/answers");
    await expect(pageB.getByText(answerText)).toHaveCount(0);

    // 4. User A accepts User B's request in Activity -> unlocks circle answers
    await pageA.goto("/activity");
    await expect(pageA.getByText("Lejla Hadžić")).toBeVisible();
    await pageA.getByRole("button", { name: "Accept request" }).click();
    await expect(
      pageA.getByText("You and Lejla are now friends")
    ).toBeVisible();

    await pageB.goto("/answers");
    await expect(pageB.getByText("1 friend answered")).toBeVisible();
    await expect(pageB.getByText(answerText)).toBeVisible();

    // 5. User A edits profile bio and verifies persistence
    await pageA.goto("/profile/edit");
    await pageA
      .getByLabel("Bio (optional)")
      .fill("Student u Sarajevu. Najbolje šetnje su nedjeljom.");
    await pageA.getByRole("button", { name: "Save changes" }).click();
    await expect(pageA).toHaveURL(/\/profile\?saved=1/);
    await expect(pageA.getByText("Profile updated")).toBeVisible();
    await expect(
      pageA.getByText("Student u Sarajevu. Najbolje šetnje su nedjeljom.")
    ).toBeVisible();

    // 6. Responsive zero-overflow check + screenshots across 320 / 360 / 390 / 768 / 1440 px
    for (const vp of RESPONSIVE_VIEWPORTS) {
      await pageA.setViewportSize({ width: vp.width, height: vp.height });
      await pageA.goto("/today");
      await expect(pageA.getByRole("heading", { name: "Today" })).toBeVisible();

      const hasHorizontalOverflow = await pageA.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(
        hasHorizontalOverflow,
        `Unexpected horizontal overflow at ${vp.name} (${vp.width}px)`
      ).toBe(false);

      await pageA.screenshot({
        path: `test-results/today-${vp.name}.png`,
        fullPage: false,
      });
    }

    // 7. Keyboard navigation check (Tab reaches Skip link and primary controls)
    await pageA.setViewportSize({ width: 1440, height: 900 });
    await pageA.goto("/today");
    await pageA.keyboard.press("Tab");
    const firstFocused = await pageA.evaluate(
      () => document.activeElement?.textContent?.trim() ?? ""
    );
    expect(firstFocused).toBe("Skip to content");
  } finally {
    await contextA.close();
    await contextB.close();
  }
});
