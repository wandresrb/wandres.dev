export function numeroAlAzar(limite: number): number {
  const [n = 0] = crypto.getRandomValues(new Uint32Array(1));
  return n % limite;
}
