const barras = svg.selectAll('rect').data(datos, d => d.id);

barras.exit().remove();

barras.enter()
  .append('rect')
    .attr('fill', '#89b4fa')
  .merge(barras)                       // union de enter y update
    .attr('x', d => x(d.mes))
    .attr('y', d => y(d.valor))
    .attr('width', x.bandwidth())
    .attr('height', d => alto - y(d.valor));
