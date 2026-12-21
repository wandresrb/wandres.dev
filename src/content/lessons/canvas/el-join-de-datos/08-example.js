svg.selectAll('rect')
  .data(datos, d => d.id)
  .join(
    entra => entra.append('rect')
      .attr('y', alto)                 // nacen desde la linea base
      .attr('height', 0),
    actualiza => actualiza,
    sale => sale.transition().duration(300)
      .attr('height', 0)
      .attr('y', alto)
      .remove()
  )
  .transition().duration(300)
    .attr('x', d => x(d.mes))
    .attr('y', d => y(d.valor))
    .attr('height', d => alto - y(d.valor));
