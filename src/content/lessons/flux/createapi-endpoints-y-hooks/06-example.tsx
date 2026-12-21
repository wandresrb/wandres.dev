function FormularioPost() {
  const [crear, { isLoading, isSuccess, reset }] = useCrearPostMutation();

  async function enviar(titulo: string) {
    try {
      const creado = await crear({ titulo }).unwrap();
      console.log("creado con id", creado.id);
    } catch {
      console.warn("el servidor rechazo la escritura");
    }
  }

  return <button disabled={isLoading} onClick={() => enviar("nuevo")}>guardar</button>;
}
