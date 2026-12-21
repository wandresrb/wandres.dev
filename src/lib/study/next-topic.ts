export function nextLesson(
  order: readonly string[],
  passed: ReadonlySet<string>,
  fromId?: string,
): string | undefined {
  const from = fromId === undefined ? -1 : order.indexOf(fromId);
  const pending = (id: string, i: number) => !passed.has(id) && i !== from;
  const after = order.find((id, i) => i > from && pending(id, i));
  return after ?? order.find(pending);
}
