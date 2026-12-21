const esEmparejamiento = (m: [string, string][]) =>
  new Set(m.flat()).size === 2 * m.length
