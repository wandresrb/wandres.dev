import { useQueryState, parseAsInteger, parseAsStringEnum } from 'nuqs';

function Listado() {
  // q se lee y escribe como useState, pero VIVE en la URL
  const [q, setQ] = useQueryState('q', { defaultValue: '' });
  // page llega ya tipado como number, con defecto 1
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1));
  // el enum queda acotado a valores validos; la basura colapsa al defecto
  const [sort, setSort] = useQueryState(
    'sort',
    parseAsStringEnum(['precio', 'novedad']).withDefault('novedad'),
  );

  // alta frecuencia: reemplaza historial en vez de empujar una entrada por tecla
  const onType = (v: string) => setQ(v, { history: 'replace' });
}
