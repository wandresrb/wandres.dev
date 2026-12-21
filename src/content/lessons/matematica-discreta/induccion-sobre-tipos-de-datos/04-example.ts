const largo = (xs: Lista): number => (xs === null ? 0 : 1 + largo(xs.res))
const conc = (xs: Lista, ys: Lista): Lista =>
  xs === null ? ys : { cab: xs.cab, res: conc(xs.res, ys) }
