// React 19: el formulario como accion + estado de envio integrado
function Alta() {
  const [estado, formAction, pending] = useActionState(crearUsuario, null);
  return (
    <form action={formAction}>
      <input name="email" />
      <button disabled={pending}>Crear</button>
      {estado?.error && <p role="alert">{estado.error}</p>}
    </form>
  );
}
