// sonda para detectar any: solo any satisface esta condicion
type EsAny<T> = 0 extends 1 & T ? true : false;

type Sospecha = EsAny<ReturnType<typeof JSON.parse>>; // true, hay un agujero

// la conversion honesta: unknown y despues validacion
async function traerUsuario(id: string): Promise<Usuario> {
  const res = await fetch(`/api/usuarios/${id}`);
  const crudo: unknown = await res.json();
  return esquemaUsuario.parse(crudo); // aqui nace el tipo real
}
