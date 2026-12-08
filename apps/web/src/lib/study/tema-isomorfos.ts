export const REOFFER_DAYS = 7;
const DAY = 86_400_000;

export interface Intento {
  activityId: string;
  firstAt: string;
}

export type Oferta =
  | { estado: "nuevo"; id: string }
  | { estado: "repetido"; id: string }
  | { estado: "agotado"; desde: string };

export function ofrecerIsomorfo(
  ids: readonly string[],
  intentos: readonly Intento[],
  now: Date,
): Oferta {
  const first = new Map<string, number>();
  for (const i of intentos) {
    if (!ids.includes(i.activityId)) continue;
    const at = Date.parse(i.firstAt);
    first.set(i.activityId, Math.min(at, first.get(i.activityId) ?? Infinity));
  }
  const nuevo = ids.find((id) => !first.has(id));
  if (nuevo) return { estado: "nuevo", id: nuevo };
  const [oldest, at] = [...first].sort((a, b) => a[1] - b[1])[0]!;
  const back = at + REOFFER_DAYS * DAY;
  return back <= now.getTime()
    ? { estado: "repetido", id: oldest }
    : { estado: "agotado", desde: new Date(back).toISOString() };
}

export function siguienteIsomorfo(
  ids: readonly string[],
  respondidos: ReadonlySet<string>,
): string | undefined {
  return ids.find((id) => !respondidos.has(id));
}
