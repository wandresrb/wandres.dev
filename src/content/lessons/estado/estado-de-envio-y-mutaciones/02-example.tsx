async function onSubmit(datos, { setError }) {
  const res = await fetch("/api/registro", { method: "POST", body: JSON.stringify(datos) });
  if (res.ok) return; // la maquina pasa a exito

  const problema = await res.json();
  if (problema.campo) {
    // error 4xx atribuible a un campo: se funde con los de validacion
    setError(problema.campo, { type: "server", message: problema.mensaje });
  } else {
    // error sin campo: sesion caducada, 5xx... va al error de formulario
    setError("root.server", { type: "server", message: "No se pudo completar el envio" });
  }
}
