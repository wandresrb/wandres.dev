type Vista = { q: string; page: number; sort: 'precio' | 'novedad' };

function parseVista(search: string): Vista {
  const p = new URLSearchParams(search);
  const pageRaw = Number(p.get('page'));
  const sort = p.get('sort');
  return {
    q: p.get('q') ?? '',
    // parseo total: NaN, negativo o basura colapsan al defecto, nunca lanza
    page: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : 1,
    sort: sort === 'precio' || sort === 'novedad' ? sort : 'novedad',
  };
}
