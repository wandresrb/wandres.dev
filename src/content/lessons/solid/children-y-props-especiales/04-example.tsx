function Entrada(props: { invalido: boolean; onTexto: (v: string) => void }) {
  let campo!: HTMLInputElement;                 // ref local al nodo
  return (
    <input
      ref={campo}                               // asignada antes de onMount
      classList={{ error: props.invalido }}     // conmuta la clase de forma quirúrgica
      on:input={(e) => props.onTexto(e.currentTarget.value)} // listener nativo directo
    />
  );
}
