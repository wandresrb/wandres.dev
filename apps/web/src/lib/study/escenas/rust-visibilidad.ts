export type TipoItem = "fn" | "struct";

export type ItemDef = { tipo: TipoItem; nombre: string; firma: string };
export type ModuloDef = { nombre: string; items: ItemDef[] };
export type Reexporte = { modulo: string; item: string };

export type Publicos = Record<string, boolean>;

export type Veredicto =
  | { ok: true }
  | { ok: false; codigo: "E0603" | "E0432"; mensaje: string; enLib: boolean };

const clase: Record<TipoItem, string> = { fn: "function", struct: "struct" };

export const claveReexporte = (r: Reexporte) => `use ${r.modulo}::${r.item}`;

function buscar(modulos: ModuloDef[], modulo: string, item: string) {
  return modulos
    .find((m) => m.nombre === modulo)
    ?.items.find((i) => i.nombre === item);
}

export function revisarLib(
  modulos: ModuloDef[],
  reexportes: Reexporte[],
  publicos: Publicos,
): Veredicto {
  for (const r of reexportes) {
    if (!publicos[claveReexporte(r)]) continue;
    const item = buscar(modulos, r.modulo, r.item);
    if (item && !publicos[`${r.modulo}::${r.item}`])
      return {
        ok: false,
        codigo: "E0603",
        mensaje: `${clase[item.tipo]} \`${item.nombre}\` is private`,
        enLib: true,
      };
  }
  return { ok: true };
}

export function resolver(
  crate: string,
  modulos: ModuloDef[],
  reexportes: Reexporte[],
  publicos: Publicos,
  camino: string,
): Veredicto {
  const lib = revisarLib(modulos, reexportes, publicos);
  if (!lib.ok) return lib;
  const partes = camino.split("::");
  const noExiste: Veredicto = {
    ok: false,
    codigo: "E0432",
    mensaje: `unresolved import \`${camino}\``,
    enLib: false,
  };
  if (partes[0] !== crate) return noExiste;
  if (partes.length === 2) {
    const r = reexportes.find(
      (x) => x.item === partes[1] && publicos[claveReexporte(x)],
    );
    return r ? { ok: true } : noExiste;
  }
  if (partes.length !== 3) return noExiste;
  const [, modulo = "", nombre = ""] = partes;
  const item = buscar(modulos, modulo, nombre);
  if (!item) return noExiste;
  if (!publicos[modulo])
    return {
      ok: false,
      codigo: "E0603",
      mensaje: `module \`${modulo}\` is private`,
      enLib: false,
    };
  if (!publicos[`${modulo}::${nombre}`])
    return {
      ok: false,
      codigo: "E0603",
      mensaje: `${clase[item.tipo]} \`${nombre}\` is private`,
      enLib: false,
    };
  return { ok: true };
}
