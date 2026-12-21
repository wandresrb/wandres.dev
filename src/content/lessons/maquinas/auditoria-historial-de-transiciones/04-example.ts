export async function tiempoEnEstado(desdeEstado: string, dias: number) {
  return db.$queryRaw`
    select t.desde as estado,
           percentile_cont(0.5) within group (order by extract(epoch from s.ocurrido_en - t.ocurrido_en)) as mediana
    from transicion t
    join transicion s on s.proceso_id = t.proceso_id and s.secuencia = t.secuencia + 1
    where t.desde = ${desdeEstado} and t.ocurrido_en > now() - make_interval(days => ${dias})
    group by t.desde`
}
