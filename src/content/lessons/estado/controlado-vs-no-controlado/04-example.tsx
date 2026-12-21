// No controlado: el valor vive en el DOM y se lee de forma perezosa
function CampoNoControlado() {
  const ref = useRef<HTMLInputElement>(null);
  const leer = () => console.log(ref.current?.value);
  return <input defaultValue="" ref={ref} onBlur={leer} />;
}
