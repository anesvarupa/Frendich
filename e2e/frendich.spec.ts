import path from "node:path";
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
  request,
}) => {
  // Verify private avatar endpoint rejects unauthenticated requests
  const avatarResponse = await request.get("/api/avatars/nonexistent-user");
  expect(avatarResponse.status()).toBe(401);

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

test("guest demo mode previews full circle read-only and navbar pill stays accurate after subroute return", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/sign-in");

  await page.getByRole("button", { name: "Explore live demo" }).click();
  await expect(page).toHaveURL(/\/today/);
  await expect(page.getByText("Demo mode")).toBeVisible();

  // Unified Today's answers shows both viewer and circle sample answers + daily painting
  await page.getByRole("link", { name: "View today's answers" }).click();
  await expect(page).toHaveURL(/\/answers/);
  await expect(
    page.getByRole("heading", { name: "Today's answers" })
  ).toBeVisible();
  await expect(page.getByText("2 friends answered")).toBeVisible();
  await expect(page.locator("aside img").first()).toBeVisible();

  // Regression test for stale optimistic navbar pill bug:
  // /friends -> click Activity in navbar -> Find a friend -> Back to friends -> Friends pill must stay active
  const primaryNav = page.getByRole("navigation", { name: "Primary" });
  await primaryNav.getByRole("link", { name: "Friends" }).click();
  await expect(page).toHaveURL(/\/friends$/);
  await primaryNav.getByRole("link", { name: "Activity" }).click();
  await expect(page).toHaveURL(/\/activity$/);

  // Navigate into Find a friend and return via in-page "Back to friends" link
  await page.goto("/friends/find");
  await expect(
    page.getByRole("heading", { name: "Find a friend" })
  ).toBeVisible();
  await expect(
    primaryNav.getByRole("link", { name: "Friends" })
  ).toHaveAttribute("aria-current", "page");

  // Also test exact lookup against static demo directory without DB reads
  await page.getByLabel("Friend ID").fill("FR-2W7B4K");
  await page.getByRole("button", { name: "Find friend" }).click();
  await expect(page.getByText("Nadija", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Search again" }).click();

  await page.getByRole("link", { name: "Back to friends" }).click();
  await expect(page).toHaveURL(/\/friends$/);
  await expect(
    primaryNav.getByRole("link", { name: "Friends" })
  ).toHaveAttribute("aria-current", "page");
  await expect(
    primaryNav.getByRole("link", { name: "Friends" })
  ).toHaveClass(/text-on-dark/);
  await expect(
    primaryNav.getByRole("link", { name: "Activity" })
  ).not.toHaveClass(/text-on-dark/);

  // Verify read-only guard on inline Edit profile in demo mode
  await primaryNav.getByRole("link", { name: "Profile" }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await page.getByRole("button", { name: "Edit profile" }).click();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Demo mode is read-only")).toBeVisible();

  // Exit demo returns cleanly to Sign in
  await page.getByRole("button", { name: "Exit demo" }).click();
  await expect(page).toHaveURL(/\/sign-in/);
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

    // 2. User A visits Today, verifies daily artwork loads, checks empty validation, and shares an answer
    await pageA.getByRole("link", { name: "Go to Today" }).click();
    await expect(pageA).toHaveURL(/\/today/);
    await expect(pageA.getByText("No friends yet.")).toBeVisible();

    const heroImageLoaded = await pageA.evaluate(async () => {
      const img = document.querySelector("main img") as HTMLImageElement | null;
      if (!img) return false;
      if (!img.complete) {
        await new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        });
      }
      return img.complete && img.naturalWidth > 0;
    });
    expect(heroImageLoaded, "Today daily artwork image failed to load").toBe(
      true
    );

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

    await expect(pageA).toHaveURL(/\/answers\?shared=1/);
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

    // 5. User A enters inline Edit profile (no page reload), crops & uploads photo, edits bio, saves inline, then removes photo
    await pageA.goto("/profile");
    await expect(pageA.getByRole("heading", { name: "Profile" })).toBeVisible();
    await pageA.getByRole("button", { name: "Edit profile" }).click();
    await expect(
      pageA.getByRole("heading", { name: "Edit profile" })
    ).toBeVisible();
    await expect(pageA).toHaveURL(/\/profile$/);

    const samplePhotoPath = path.join(
      process.cwd(),
      "public",
      "art",
      "monet-antibes.jpg"
    );
    const [fileChooser] = await Promise.all([
      pageA.waitForEvent("filechooser"),
      pageA.getByRole("button", { name: "Upload photo" }).click(),
    ]);
    await fileChooser.setFiles(samplePhotoPath);

    // Interactive circular cropper dialog opens -> adjust zoom and save photo
    await expect(
      pageA.getByRole("dialog", { name: "Adjust photo" })
    ).toBeVisible();
    await pageA.getByRole("slider", { name: "Zoom" }).fill("1.3");
    await pageA.getByRole("button", { name: "Save photo" }).click();
    await expect(pageA.getByText("Profile photo updated.")).toBeVisible();

    await pageA
      .getByLabel("Bio (optional)")
      .fill("Student u Sarajevu. Najbolje šetnje su nedjeljom.");
    await pageA.getByRole("button", { name: "Save changes" }).click();
    await expect(pageA.getByRole("heading", { name: "Profile" })).toBeVisible();
    await expect(pageA.getByText("Profile updated")).toBeVisible();
    await expect(
      pageA.getByText("Student u Sarajevu. Najbolje šetnje su nedjeljom.")
    ).toBeVisible();

    // Verify uploaded photo loads from /api/avatars/[userId] in the larger profile avatar
    const profileAvatar = pageA.locator('main img[src*="/api/avatars/"]').first();
    await expect(profileAvatar).toBeVisible();
    const avatarLoaded = await profileAvatar.evaluate(async (img: HTMLImageElement) => {
      if (!img.complete) {
        await new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        });
      }
      return img.complete && img.naturalWidth > 0;
    });
    expect(avatarLoaded, "Uploaded profile avatar image failed to render").toBe(
      true
    );

    await pageA.screenshot({
      path: "test-results/profile-desktop-1440.png",
      fullPage: false,
    });

    // Verify User B also sees User A's custom photo AND the daily painting on unified Today's answers
    await pageB.goto("/answers");
    await expect(
      pageB.getByRole("heading", { name: "Today's answers" })
    ).toBeVisible();
    await expect(
      pageB.locator('main img[src*="/api/avatars/"]').first()
    ).toBeVisible();
    await expect(pageB.locator("aside img").first()).toBeVisible();
    await pageB.waitForTimeout(600);
    await pageB.screenshot({
      path: "test-results/answers-desktop-1440.png",
      fullPage: false,
    });

    // Remove the photo inline and confirm clean fallback to initials
    await pageA.getByRole("button", { name: "Edit profile" }).click();
    await pageA.getByRole("button", { name: "Remove" }).click();
    await expect(pageA.getByText("Profile photo removed.")).toBeVisible();
    await expect(pageA.locator('main img[src*="/api/avatars/"]')).toHaveCount(0);

    // 6. Responsive zero-overflow check + screenshots across 320 / 360 / 390 / 768 / 1440 px
    for (const vp of RESPONSIVE_VIEWPORTS) {
      await pageA.setViewportSize({ width: vp.width, height: vp.height });
      await pageA.goto("/today");
      await expect(pageA.getByRole("heading", { name: "Today" })).toBeVisible();
      // Wait for staged RevealItem entrance animations (max delay 0.14s + 0.36s duration) to finish before snapshotting.
      await pageA.waitForTimeout(600);
      await pageA.waitForFunction(() => {
        const animated = Array.from(
          document.querySelectorAll("main [style*='opacity']")
        );
        return animated.every((el) => Number(getComputedStyle(el).opacity) > 0.99);
      });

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
