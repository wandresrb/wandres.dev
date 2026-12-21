void __iomem *fb  = ioremap_wc(bar_phys, bar_len);   /* framebuffer: rafagas */
void __iomem *reg = ioremap(ctrl_phys, ctrl_len);    /* registros: UC estricto */
