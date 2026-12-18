import { chromium } from "playwright";
import QR from "qrcode";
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
  const url = process.env.TEST_URL || "http://localhost:5173";
  p.setDefaultTimeout(20000);
  p.on("pageerror", (e) => console.log(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  const shot = (name) => p.screenshot({ path: "/tmp/" + name + ".png" });
  await p.goto(url);
  await p.waitForSelector("input");
  await p.evaluate(() => document.fonts.ready);
  await shot("home");
  await p.fill("input", "042");
  await p.click("form button");
  for (const id of ["042", "043", "044", "045"]) {
    if (id !== "042") await p.goto(url + "/job/" + id);
    await p.waitForSelector("canvas");
    assert.equal(
      new URL(p.url()).pathname.replace(/\/$/, ""),
      new URL(url).pathname.replace(/\/$/, "") + "/job/" + id,
    );
    await p.waitForTimeout(3200);
    await shot(id);
    assert.equal(
      await p.innerText(".tag"),
      "Block " + { "042": "28", "043": "8", "044": "17b", "045": "38" }[id],
    );
    console.log(id, await p.innerText(".tag"));
    if (id === "042") {
      await p.tap(".startView");
      await p.waitForTimeout(1450);
      await shot("bridge");
      await p.tap('[aria-label="Übersicht"]');
      await p.waitForTimeout(1450);
      await shot("overview");
    }
    await p.tap('[aria-label="Vollbild"]');
    await p.tap('[aria-label="Übersicht"]');
    await p.tap('[aria-label="Ziel fokussieren"]');
    await p.tap('[aria-label="Verkleinern"]');
  }
  await p.tap(".task");
  await p.reload();
  assert(await p.isChecked(".task input"));
  await p.click(".green");
  await p.click("dialog .green");
  await p.waitForSelector(".success");
  await p.reload();
  await p.waitForSelector(".done");
  await p.click(".job>button:last-of-type");
  await p.click('[aria-label="Zurück"]');
  assert.equal(p.url(), url + "/");
  await p.setViewportSize({ width: 1280, height: 900 });
  await shot("desktop");
  await p.evaluate(
    async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 640;
      const draw = () => canvas.getContext("2d").drawImage(img, 0, 0);
      navigator.mediaDevices.getUserMedia = async () => {
        setInterval(draw, 100);
        return canvas.captureStream(10);
      };
    },
    await QR.toDataURL(url + "/job/042", { width: 640 }),
  );
  await p.click(".landing>button");
  await p.waitForSelector("canvas");
  await p.waitForTimeout(3200);
  await shot("wide");
  assert.equal(p.url(), url + "/job/042");
  console.log("QR", p.url());
} finally {
  await browser.close();
}
