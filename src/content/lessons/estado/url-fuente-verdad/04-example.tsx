import { useQueryState, parseAsInteger } from 'nuqs';

function Listado() {
  const [q, setQ] = useQueryState('q', { defaultValue: '' });
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1));
  // q y page se leen y escriben como useState, pero VIVEN en la URL:
  // compartibles, navegables y recargables sin esfuerzo extra
}
