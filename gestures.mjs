import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await p.goto("http://localhost:5173/job/042");
  await p.waitForSelector("canvas");
  await p.waitForTimeout(3300);
  await p.screenshot({ path: "/tmp/after.png" });
  const session = await p.context().newCDPSession(p);
  async function gesture(points) {
    for (let i = 0; i <= 6; i++) {
      await session.send("Input.dispatchTouchEvent", {
        type: i === 0 ? "touchStart" : "touchMove",
        touchPoints: points(i),
      });
      await p.waitForTimeout(65);
    }
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await p.waitForTimeout(400);
  }
  const marker = () => p.locator(".pin").getAttribute("style");
  const before = await marker();
  await gesture((i) => [{ x: 95 + i * 19, y: 420 }]);
  const rotated = await marker();
  console.log({ before, rotated });
  assert.notEqual(before, rotated);
  await gesture((i) => [
    { x: 145 - i * 7, y: 420 },
    { x: 245 + i * 7, y: 420 },
  ]);
  console.log(await marker());
  assert.notEqual(rotated, await marker());
  await gesture((i) => [{ x: 185, y: 550 - i * 30 }]);
  console.log("scroll", await p.evaluate(() => scrollY));
  assert(await p.evaluate(() => scrollY > 60));
} finally {
  await browser.close();
}
