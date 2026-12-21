const banda = area()
  .x(d => x(d.fecha))
  .y0(d => y(d.min))
  .y1(d => y(d.max))
  .curve(curveMonotoneX);
