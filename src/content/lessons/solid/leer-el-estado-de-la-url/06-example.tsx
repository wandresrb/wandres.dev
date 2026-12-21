import { useSearchParams } from "@solidjs/router";

function Filtros() {
  const [params] = useSearchParams();
  const pagina = () => Number(params.pagina) || 1;
  const etiquetas = () => [params.etiqueta].flat().filter(Boolean);
  // ?etiqueta=a&etiqueta=b  ->  ["a", "b"]
  return <p>Página {pagina()} · {etiquetas().length} etiquetas</p>;
}
