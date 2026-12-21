export async function load({ platform }) {
  const sesion = await platform.env.KV.get("sesion");
  return { sesion };
}
