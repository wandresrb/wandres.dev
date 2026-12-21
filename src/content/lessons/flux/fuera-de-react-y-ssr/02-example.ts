// un interceptor de red que lee la sesion sin ser un componente
export async function apiFetch(url: string, init?: RequestInit) {
  const { token, salir } = useSesion.getState()
  const res = await fetch(url, {
    ...init,
    headers: { ...init?.headers, Authorization: `Bearer ${token}` },
  })
  if (res.status === 401) salir()   // escribir el store desde codigo plano
  return res
}
