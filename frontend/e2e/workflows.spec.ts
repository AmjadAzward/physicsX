import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
test("gravity from landing page through round-trip export", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("Launch lab").click();
  await page.getByLabel("Preset", { exact: true }).selectOption("Binary stars");
  await page.getByRole("button", { name: "Restart", exact: true }).click();
  await page.getByLabel("gravity", { exact: true }).fill("1.2");
  await expect(page.locator(".coords")).toContainText("Browser");
  await page.waitForTimeout(450);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(page.locator(".metrics")).toContainText("drift");
  await page.getByTitle("Save experiment").click();
  await page.getByLabel("Name", { exact: true }).fill("Orbit check");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Save experiment" })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Saved" }),
  ).toBeVisible();
  await page.goto("/experiments");
  await page.getByText("Open", { exact: true }).click();
  await expect(page.getByLabel("gravity", { exact: true })).toHaveValue("1.2");
  await page.getByRole("button", { name: "Step", exact: true }).click();
  await page.getByTitle("Export", { exact: true }).click();
  const got = page.waitForEvent("download");
  await page.getByText("Measurements CSV").click();
  expect((await got).suggestedFilename()).toMatch(/csv$/);
  await page.goto("/experiments");
  const file = page.waitForEvent("download");
  await page.getByText("Export JSON").click();
  await page
    .locator("input[type=file]")
    .setInputFiles(await (await file).path());
  await expect(page.getByText("Orbit check")).toHaveCount(2);
});
test("all lab canvases initialize and render", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const lab of [
    "particles",
    "waves",
    "fluid",
    "chaos",
    "sandbox",
    "fractals",
    "cloth",
  ]) {
    await page.goto("/lab/" + lab);
    await expect(page.locator(".viewport canvas")).toBeVisible();
    if (lab === "fractals")
      await expect(page.locator(".coords")).toContainText("100%");
    else await expect(page.locator(".metrics")).toBeVisible();
    await page.waitForTimeout(400);
    expect(errors).toEqual([]);
  }
});
test("mobile drawers, import errors and worker benchmark", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/lab/gravity");
  await page.getByLabel("Inspector").click();
  await expect(page.getByLabel("Preset", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.goto("/experiments");
  await page.locator("input[type=file]").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await expect(page.getByRole("status")).toContainText("Invalid");
  await page.goto("/benchmarks");
  await page.getByText("Run benchmark").click();
  await expect(page.locator("table")).toContainText("Browser");
});
test("remote gravity executes live server batches", async ({ page }) => {
  test.skip(
    !process.env.PX_TEST_API,
    "Set PX_TEST_API to run connected workflow",
  );
  await page.goto("/settings");
  await expect(page.getByPlaceholder("http://localhost:8000")).toHaveValue("");
  await page
    .getByPlaceholder("http://localhost:8000")
    .fill(process.env.PX_TEST_API!);
  await page.getByText("Save settings").click();
  await expect(page.getByRole("status")).toContainText("Connected");
  await page.reload();
  await expect(page.getByPlaceholder("http://localhost:8000")).toHaveValue(
    process.env.PX_TEST_API!,
  );
  await page.goto("/lab/gravity");
  for (const engine of [
    "NumPy",
    "Python",
    ...(process.env.PX_TEST_MOJO ? ["Mojo"] : []),
  ]) {
    await page.getByLabel("Compute engine").selectOption(engine);
    await expect(page.locator(".coords")).toContainText(engine);
    await expect(page.locator(".metrics output").first()).not.toHaveText("0 s");
    await expect(page.locator(".toast")).toHaveCount(0);
  }
});

test("comparison transport advances both timelines together", async ({
  page,
}) => {
  await page.goto("/compare");
  await page.getByLabel("Experiment 2", { exact: true }).selectOption("chaos");
  await page.getByRole("button", { name: "Step", exact: true }).click();
  const times = page.locator(".metrics > div:first-child output");
  await expect(times).toHaveText(["0.00833 s", "0.00833 s"]);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.waitForTimeout(550);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.waitForTimeout(280);
  const [a, b] = await times.allTextContents();
  expect(parseFloat(a)).toBeGreaterThan(0.1);
  expect(a).toBe(b);
});

test("share a browser setup without sharing a saved record", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/lab/gravity");
  await page.getByLabel("Preset", { exact: true }).selectOption("Binary stars");
  await page.getByTitle("Export", { exact: true }).click();
  await page.getByText("Copy setup link").click();
  await expect(page.getByText("Setup link copied")).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  const recipient = await context.newPage();
  await recipient.goto(link);
  await expect(recipient.getByLabel("Preset", { exact: true })).toHaveValue(
    "Binary stars",
  );
  await recipient.goto("/lab/fluid#setup=%");
  await expect(recipient.getByText(/Invalid shared setup/)).toBeVisible();
});

for (const format of ["webm", "mp4"]) {
  test(
    "download a playable canvas recording as " + format,
    async ({ page }) => {
      if (format === "mp4")
        await page.addInitScript(() => {
          const supports = MediaRecorder.isTypeSupported.bind(MediaRecorder);
          MediaRecorder.isTypeSupported = (type) =>
            !type.startsWith("video/webm") && supports(type);
        });
      await page.goto("/lab/gravity");
      await expect(page.locator(".coords")).toContainText("Browser");
      await page.getByTitle("Record simulation").click();
      await page.waitForTimeout(1300);
      const event = page.waitForEvent("download");
      await page.getByTitle("Stop and download recording").click();
      const clip = await event;
      expect(clip.suggestedFilename()).toBe("gravity." + format);
      const file = await clip.path();
      const bytes = await readFile(file);
      if (format === "mp4") expect(bytes.toString("ascii", 4, 8)).toBe("ftyp");
      else expect(bytes.readUInt32BE(0)).toBe(0x1a45dfa3);
      const input = await page.evaluateHandle(() =>
        document.createElement("input"),
      );
      await input.evaluate((el) => (el.type = "file"));
      await input.setInputFiles(file);
      const width = await input.evaluate(
        (el) =>
          new Promise<number>((resolve, reject) => {
            const video = document.createElement("video");
            video.onloadeddata = () => resolve(video.videoWidth);
            video.onerror = () => reject(Error("Invalid recording"));
            video.src = URL.createObjectURL(el.files![0]);
          }),
      );
      expect(width).toBeGreaterThan(0);
    },
  );
}
