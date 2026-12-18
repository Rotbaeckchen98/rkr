import * as T from "three";
import { ring } from "./model";

// Batch static architectural details into one mesh per visibility group.
export function architecture(roof = false) {
  const positions: number[] = [],
    colors: number[] = [];
  const cube = new T.BoxGeometry();
  const v = new T.Vector3();
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    l: number,
    color: string,
    q = new T.Quaternion(),
  ) {
    const c = new T.Color(color);
    for (const i of cube.index!.array) {
      v.fromBufferAttribute(cube.attributes.position, i);
      v.set(v.x * w, v.y * h, v.z * l).applyQuaternion(q);
      positions.push(x + v.x, y + v.y, z + v.z);
      colors.push(c.r, c.g, c.b);
    }
  }
  function beam(
    a: T.Vector3,
    b: T.Vector3,
    width: number,
    height: number,
    color: string,
  ) {
    const center = a.clone().lerp(b, 0.5);
    const q = new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0, 0, 1),
      b.clone().sub(a).normalize(),
    );
    box(center.x, center.y, center.z, width, height, a.distanceTo(b), color, q);
  }
  const white = "#f5f8fc",
    steel = "#526883",
    glass = "#476782",
    blue = "#5383aa";
  for (let i = 0; i < 8; i++) {
    const point = (r: number, h: number, t: number) => {
      const a = ring(r)[i],
        b = ring(r)[(i + 1) % 8];
      return new T.Vector3(
        a[0] + (b[0] - a[0]) * t,
        h,
        a[1] + (b[1] - a[1]) * t,
      );
    };
    if (roof) {
      const rows = 22;
      for (let k = 0; k < rows; k++) {
        const r = 6 + k * 1.1,
          y = 23 + k * 0.16;
        beam(
          point(r, y, 0),
          point(r, y, 1),
          1.7,
          0.65,
          k < 4 ? "#d4ebf9" : k % 4 ? "#97bad5" : "#84aaca",
        );
      }
      beam(point(6, 23, 0), point(6, 23, 1), 1, 1, white);
      beam(point(30, 26, 0), point(30, 26, 1), 1, 2, blue);
      const n = i === 6 || i === 2 ? 7 : 4;
      for (let k = 0; k < n; k++) {
        const t = k / n,
          peak = point(29, 33, t);
        beam(point(29, 17, t), peak, 0.65, 0.65, steel);
        beam(peak, point(9, 24, t), 0.48, 0.48, white);
        beam(point(6, 23.5, t), point(30, 27, t), 0.6, 0.6, white);
      }
    } else {
      // Elevated perimeter concourse and supports
      beam(point(32, 8.4, 0), point(32, 8.4, 1), 9, 1.1, "#c7d2df");
      beam(point(36, 9.6, 0), point(36, 9.6, 1), 0.6, 1.5, white);
      for (let k = 0; k < 5; k++) {
        const p = point(34, 4, k / 5);
        box(p.x, 4, p.z, 1.6, 8, 1.6, "#a9bacc");
      }
    }
  }
  if (!roof) {
    // VIP building, glazed passage above the common starting point
    box(-100, 6, 0, 22, 12, 52, "#d7e2ee");
    for (const y of [3, 8.5]) box(-100, y, 0, 22.4, 3.8, 52.4, glass);
    for (let i = -24; i <= 24; i += 4)
      for (const x of [-111.4, -88.6]) box(x, 6, i, 0.6, 12, 0.55, white);
    box(-100, 12.5, 0, 24, 1.3, 54, white);
    box(-100, 13.3, 0, 20, 0.5, 50, "#c3d0de");
    box(-78, 10.8, 0, 24, 4, 8, glass);
    for (const y of [8.8, 13]) box(-78, y, 0, 24, 0.75, 9, white);
    for (let i = -88; i < -66; i += 3) box(i, 11, 0, 0.4, 4, 8.2, white);
    for (const d of [-1, 1]) {
      // Twin flights leading away from the bridge, with a central landing.
      for (let i = 0; i < 28; i++) {
        const h = ((i + 1) * 9) / 28;
        box(
          -78,
          h / 2,
          d * (16.5 + i),
          12,
          h,
          1,
          i % 2 ? "#91a5bc" : "#e2eaf5",
        );
      }
      for (const x of [-84, -78, -72]) {
        beam(
          new T.Vector3(x, 1.6, 16 * d),
          new T.Vector3(x, 10.6, 44 * d),
          0.42,
          0.45,
          steel,
        );
        for (let i = 0; i <= 28; i += 4)
          box(x, 1 + (i * 9) / 28, d * (16 + i), 0.35, 1.6, 0.35, steel);
      }
      box(-76, 8.5, 47 * d, 16, 1, 6, white);
      for (const s of [-1, 1]) {
        const x = 61 * s,
          z = 69 * d;
        box(x, 1, z, 5, 2, 5, white);
        box(x, 26, z, 1.35, 51, 1.35, steel);
        const rot = new T.Quaternion().setFromEuler(
          new T.Euler(0, Math.atan2(-x, -z), 0),
        );
        box(x, 52, z, 13, 7, 1.8, steel, rot);
        for (let a = -5; a <= 5; a += 2)
          for (let b = -2; b <= 2; b += 2) {
            const p = new T.Vector3(a, b, 1).applyQuaternion(rot);
            box(x + p.x, 52 + b, z + p.z, 1.55, 1.45, 0.32, "#fffbea", rot);
          }
      }
    }
  }
  cube.dispose();
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}
