#define REG_STATUS  0x00
#define REG_CTRL    0x04
#define CMD_START   BIT(0)

u32 st = readl(regs + REG_STATUS);   /* correcto */
writel(CMD_START, regs + REG_CTRL);  /* correcto */

/* u32 st = *(volatile u32 *)(regs + REG_STATUS);   PROHIBIDO: sparse lo delata */
