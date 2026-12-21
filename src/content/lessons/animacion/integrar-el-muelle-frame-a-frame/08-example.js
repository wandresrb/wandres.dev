// El mismo muelle rigido sin amortiguar, paso de 40 ms.
let ex = { x: 1, v: 0 }, si = { x: 1, v: 0 };
for (let i = 0; i < 10; i++) {
  ex = pasoExplicito(ex, 0, 1600, 0, 1, 0.04);
  si = paso(si, 0, 1600, 0, 1, 0.04);
  console.log(i, ex.x.toFixed(2), si.x.toFixed(2));
}
// 0    1.00  -1.56      5    44.13   1.45
// 1   -1.56  -0.13      6    59.18   0.38
// 2   -6.68   1.63      7   -38.74  -1.66
// 3   -7.81  -0.79      8  -288.15   0.56
// 4    8.17  -1.19      9  -438.38   1.35
