import { useSearchParams } from "@solidjs/router";

export default function Catalogo() {
  const [params, setParams] = useSearchParams();
  return (
    <>
      <button onClick={() => setParams({ orden: "precio" })}>Por precio</button>
      <button onClick={() => setParams({ orden: undefined })}>Quitar orden</button>
      <p>Orden actual: {params.orden ?? "ninguno"}</p>
    </>
  );
}
