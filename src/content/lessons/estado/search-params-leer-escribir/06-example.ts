function serializeVista(v: Vista): string {
  const p = new URLSearchParams();
  if (v.q !== '') p.set('q', v.q);            // omite el string vacio
  if (v.page !== 1) p.set('page', String(v.page)); // omite el defecto
  if (v.sort !== 'novedad') p.set('sort', v.sort);
  const s = p.toString();
  return s ? `?${s}` : '';                    // vista por defecto: URL desnuda
}
