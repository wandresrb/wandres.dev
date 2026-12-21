// Rejilla horizontal completa en una sola d
function rejillaH(x0, x1, ys) {
  return ys.map(y => `M${x0} ${y}H${x1}`).join('');
}
rejillaH(40, 380, [20, 60, 100, 140, 180]);
