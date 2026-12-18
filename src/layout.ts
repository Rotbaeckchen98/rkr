// Clockwise from the north stand. Coordinates in the horizontal XZ plane.
export const sectors = [
  ["6 8", "5a 5b 7a 7b"],
  ["10 12", "9 11"],
  ["14 16 18 20", "15a 15b 17a 17b 17c 19a 19b"],
  ["22 24", "21 23"],
  ["26 28", "25 27 29a"],
  ["30 32", "31 33"],
  ["34 36 38 40 42", "35 37 39 41 43"],
  ["2 4", "1a 1b 3a 3b"],
];
export function ring(r: number) {
  const x = 40 + r,
    z = 60 + r,
    a = 17 + r * 0.42,
    b = 34 + r * 0.42;
  return [
    [-a, -z],
    [a, -z],
    [x, -b],
    [x, b],
    [a, z],
    [-a, z],
    [-x, b],
    [-x, -b],
  ];
}
