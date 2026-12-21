#include <linux/delay.h>

/* en contexto atomico: el hardware exige 2 us tras el reset */
writel(RESET, dev->regs + REG_CTRL);
udelay(2);                       /* busy-wait: quema ~2 us de CPU */
writel(START, dev->regs + REG_CTRL);
