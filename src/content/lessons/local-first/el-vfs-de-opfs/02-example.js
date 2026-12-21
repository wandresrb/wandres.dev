// La correspondencia que sostiene todo el nivel, en esencia
const io = {
  xRead:     (h, buf, off) => h.read(buf, { at: off }),
  xWrite:    (h, buf, off) => h.write(buf, { at: off }),
  xTruncate: (h, n)        => h.truncate(n),
  xFileSize: (h)           => h.getSize(),
  xSync:     (h)           => h.flush(),
  xClose:    (h)           => h.close(),
};
