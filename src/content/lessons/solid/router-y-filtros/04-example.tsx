import { useIsRouting } from "@solidjs/router";

function ProgresoNavegacion() {
  const enRuta = useIsRouting();
  return (
    <div
      class="barra-navegacion"
      classList={{ activa: enRuta() }}
      aria-hidden="true"
    />
  );
}
