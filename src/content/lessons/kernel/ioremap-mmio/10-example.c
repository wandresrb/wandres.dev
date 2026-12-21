u32 v = readl(regs + REG_CTRL);
v &= ~CTRL_MASK;        /* limpia el campo */
v |= CTRL_MODE_FAST;    /* fija el nuevo valor */
writel(v, regs + REG_CTRL);
