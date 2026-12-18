import { copyFile, mkdir } from "node:fs/promises";
import jobs from "../src/jobs.json" with { type: "json" };

// GitHub Pages serves directory indexes without a server-side SPA rewrite.
for (const route of ["admin", ...jobs.map((job) => "job/" + job.id)]) {
  const dir = "dist/" + route;
  await mkdir(dir, { recursive: true });
  await copyFile("dist/index.html", `${dir}/index.html`);
}
