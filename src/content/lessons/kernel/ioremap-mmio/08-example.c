u8  readb(a);   u16 readw(a);   u32 readl(a);   u64 readq(a);
void writeb(v,a); void writew(v,a); void writel(v,a); void writeq(v,a);

u32 v = readl_relaxed(a);   /* sin barreras: mas rapido, tu ordenas a mano */
u32 b = ioread32be(a);      /* registro big-endian explicito */
