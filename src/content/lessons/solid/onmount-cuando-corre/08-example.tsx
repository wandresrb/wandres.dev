// Asi lo define Solid, sin magia oculta:
export function onMount(fn: () => void): void {
  createEffect(() => untrack(fn));
}
