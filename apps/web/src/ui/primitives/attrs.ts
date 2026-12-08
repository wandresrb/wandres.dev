export type DataAttrs = Record<`data-${string}`, "" | undefined>;

export function dataAttrs(
  flags: Record<string, boolean | undefined>,
): DataAttrs {
  const attrs: DataAttrs = {};
  for (const [name, on] of Object.entries(flags)) {
    attrs[`data-${name}`] = on ? "" : undefined;
  }
  return attrs;
}
