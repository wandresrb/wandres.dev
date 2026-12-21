import { actions, isInputError } from 'astro:actions';

const { data, error } = await actions.suscribir(entrada);
if (error) {
  if (isInputError(error)) {
    // error.fields.email es un array de mensajes para ese campo
    for (const campo in error.fields) {
      marcarCampo(campo, error.fields[campo]);
    }
    return;
  }
  // no es de validacion: un fallo de otra clase
  mostrarAviso(error.message);
}
