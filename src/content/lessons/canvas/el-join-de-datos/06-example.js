svg.selectAll('rect')
  .data(datos, d => d.id)
  .join('rect')
    .attr('x', d => x(d.mes))
    .attr('y', d => y(d.valor))
    .attr('width', x.bandwidth())
    .attr('height', d => alto - y(d.valor))
    .attr('fill', '#89b4fa');
