import * as T from "three";
import { ring } from "./layout";

// Batch static architectural details into one mesh for the entire concourse.
export function architecture() {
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
    steel = "#526883";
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
    // Elevated perimeter concourse and supports
    beam(point(32, 8.4, 0), point(32, 8.4, 1), 9, 1.1, "#c7d2df");
    beam(point(36, 9.6, 0), point(36, 9.6, 1), 0.6, 1.5, white);
    for (let k = 0; k < 5; k++) {
      const p = point(34, 4, k / 5);
      box(p.x, 4, p.z, 1.6, 8, 1.6, "#a9bacc");
    }
  }
  // VIP building and bridge above the starting point.
  box(-100, 6, 0, 22, 12, 52, white);
  box(-78, 10.8, 0, 24, 4, 8, "#afc0d3");
  box(-78, 13, 0, 24, 0.75, 9, white);
  for (const d of [-1, 1]) {
    // Twin flights leading away from the bridge, with a central landing.
    for (let i = 0; i < 28; i++) {
      const h = ((i + 1) * 9) / 28;
      box(-78, h / 2, d * (16.5 + i), 12, h, 1, i % 2 ? "#91a5bc" : "#e2eaf5");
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
  }
  cube.dispose();
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}
