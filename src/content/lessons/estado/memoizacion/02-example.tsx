// useMemo: cachea una derivacion cara mientras sus entradas no cambien
const ordenadas = useMemo(
  () => filas.slice().sort(comparador), // funcion pura y costosa
  [filas, comparador] // recalcula solo si cambia una dep por referencia
);
