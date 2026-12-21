const nand = (p: boolean, q: boolean) => !(p && q)

const no  = (p: boolean) => nand(p, p)
const y2  = (p: boolean, q: boolean) => no(nand(p, q))
const o2  = (p: boolean, q: boolean) => nand(no(p), no(q))
