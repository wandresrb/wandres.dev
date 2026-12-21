const esLittleEndian = (() => {
  const b = new ArrayBuffer(4);
  new Uint32Array(b)[0] = 0x11223344;
  return new Uint8Array(b)[0] === 0x44;
})();

function empaquetar(r, g, b, a) {
  return esLittleEndian
    ? (a << 24) | (b << 16) | (g << 8) | r
    : (r << 24) | (g << 16) | (b << 8) | a;
}
