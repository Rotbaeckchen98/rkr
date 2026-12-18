import * as T from "three";
import { ring, sectors } from "./layout";
export function stands() {
  const blocks: Record<string, T.BufferGeometry> = {};
  sectors.forEach((levels, s) =>
    levels.forEach((list, l) => {
      const names = list.split(" "),
        height = s === 6 ? 1.23 : s === 2 ? 1.06 : 1;
      const start = l ? 0 : 14,
        rows = l ? 10 : 11;
      names.forEach((id, k) => {
        const vertices: number[] = [],
          colors: number[] = [];
        function face(points: number[][], color: string) {
          const c = new T.Color(color);
          for (const i of [0, 1, 2, 0, 2, 3]) {
            vertices.push(...points[i]);
            colors.push(c.r, c.g, c.b);
          }
        }
        function point(r: number, y: number, u: number) {
          const v = ring(r),
            [x, z] = v[s],
            [X, Z] = v[(s + 1) % 8];
          const t = (k + u) / names.length;
          return [x + t * (X - x), y * height, z + t * (Z - z)];
        }
        function strip(
          r: number,
          R: number,
          y: number,
          Y: number,
          a: number,
          b: number,
          c: string,
        ) {
          face(
            [point(r, y, a), point(r, y, b), point(R, Y, b), point(R, Y, a)],
            c,
          );
        }
        const base = l ? 1 : 8.7,
          gap = (0.85 * names.length) / (s % 2 ? 40 : s % 4 ? 75 : 45);
        for (let i = 0; i < rows; i++) {
          const r = start + i * 1.2,
            y = base + i * 0.69;
          strip(r, r, y - 0.69, y, gap, 1 - gap, "#cbd6e4");
          strip(r, r + 1.2, y, y, gap, 1 - gap, i % 2 ? "#eef3f8" : "#ffffff");
          for (const u of [gap, 1 - gap])
            face(
              [
                point(r, 0, u),
                point(r, y, u),
                point(r + 1.2, y, u),
                point(r + 1.2, 0, u),
              ],
              "#aab7ca",
            );
          for (const u of [0, 1 - gap])
            strip(r, r + 1.2, y - 0.72, y - 0.03, u, u + gap, "#b9c7d7");
        }
        strip(start, start, 0, base - 0.68, gap, 1 - gap, "#a4b3c8");
        const end = start + rows * 1.2,
          top = base + (rows - 1) * 0.69;
        strip(end, end, top, 0, 0, 1, "#d6dfec");
        if (l) {
          strip(end, end + 2, top - 0.5, top - 0.5, 0, 1, "#8293ac");
          strip(3.55, 3.55, 3.85, 1.8, 0.34, 0.66, "#536581");
          strip(3.55, 6.1, 3.85, 3.85, 0.34, 0.66, "#edf2f9");
        }
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
        g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
        g.computeVertexNormals();
        blocks[id] = g;
      });
    }),
  );
  return blocks;
}
export function ground() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1536;
  const c = canvas.getContext("2d")!;
  c.translate(768, 768);
  c.scale(6, 6);
  function polygon(r: number) {
    c.beginPath();
    ring(r).forEach(([x, z]) => c.lineTo(x, z));
    c.closePath();
  }
  c.shadowBlur = 42;
  c.shadowOffsetY = 18;
  c.shadowColor = "#32496855";
  c.beginPath();
  c.roundRect(-117, -55, 59, 110, 7);
  c.fillStyle = "#dbe4ef";
  c.fill();
  polygon(39);
  c.fillStyle = "#d5dfeb";
  c.fill();
  c.shadowBlur = c.shadowOffsetY = 0;
  polygon(38);
  c.fillStyle = "#eef2f8";
  c.fill();
  c.fillStyle = "#b6c4d6";
  c.fillRect(-111, -27, 23, 56);
  for (const z of [-47, 16]) c.fillRect(-86, z, 16, 32);
  polygon(26);
  c.fillStyle = "#8c9fb7";
  c.fill();
  polygon(0.2);
  c.fillStyle = "#dadfe7";
  c.fill();
  c.fillStyle = "#cda698";
  c.strokeStyle = "#ffffff91";
  c.lineWidth = 0.16;
  for (let i = 0; i < 6; i++) {
    c.beginPath();
    c.roundRect(-37 + i, -58 + i, 74 - i * 2, 116 - i * 2, 33 - i);
    if (!i) c.fill();
    c.stroke();
  }
  c.fillStyle = "#56a967";
  c.fill();
  for (let i = 0; i < 12; i++) {
    c.fillStyle = i % 2 ? "#65b879" : "#60b073";
    c.fillRect(-28, -43 + i * 7.2, 56, 7.3);
  }
  c.strokeStyle = "white";
  c.lineWidth = 0.32;
  c.strokeRect(-26, -41, 52, 82);
  c.beginPath();
  c.moveTo(-26, 0);
  c.lineTo(26, 0);
  c.stroke();
  for (const sign of [-1, 1]) {
    c.strokeRect(-16, 41 * sign, 32, -13 * sign);
    c.strokeRect(-7, 41 * sign, 14, -4 * sign);
    c.beginPath();
    c.arc(0, 32 * sign, 7, sign > 0 ? 3.76 : 0.62, sign > 0 ? 5.66 : 2.52);
    c.stroke();
  }
  c.beginPath();
  c.arc(0, 0, 7, 0, 7);
  c.stroke();
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
