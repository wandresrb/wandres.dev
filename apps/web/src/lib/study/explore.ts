export const normalize = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export const searchText = (route: {
  title: string;
  areaName: string;
  description: string;
  subrutas?: string[];
}) =>
  normalize(
    [
      route.title,
      route.areaName,
      route.description,
      ...(route.subrutas ?? []),
    ].join(" "),
  );

export function matches(
  card: { search: string; area: string },
  query: string,
  area: string,
): boolean {
  if (area !== "todas" && card.area !== area) return false;
  return normalize(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => card.search.includes(word));
}
