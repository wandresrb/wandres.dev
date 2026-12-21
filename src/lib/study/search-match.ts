import type { StudySearchGroup, StudySearchItem } from "./search-model";

export const normalizeStudySearch = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

export interface PreparedStudySearchGroup {
  heading: string;
  items: { item: StudySearchItem; text: string; title: string }[];
}

export function prepareStudySearch(
  groups: StudySearchGroup[],
): PreparedStudySearchGroup[] {
  return groups.map((group) => ({
    heading: group.heading,
    items: group.items.map((item) => ({
      item,
      text: normalizeStudySearch(
        [item.value, ...item.keywords, item.meta ?? ""].join(" "),
      ),
      title: normalizeStudySearch(item.keywords[0] ?? item.value),
    })),
  }));
}

export function searchStudy(
  groups: PreparedStudySearchGroup[],
  query: string,
  limit: number,
): StudySearchGroup[] {
  const search = normalizeStudySearch(query);
  const words = search.split(" ");
  return groups
    .map((group) => {
      if (!search)
        return {
          heading: group.heading,
          items: group.items.slice(0, limit).map((entry) => entry.item),
        };
      const prefix: StudySearchItem[] = [];
      const rest: StudySearchItem[] = [];
      for (const entry of group.items) {
        if (prefix.length >= limit) break;
        if (!words.every((word) => entry.text.includes(word))) continue;
        (entry.title.startsWith(search) ? prefix : rest).push(entry.item);
      }
      return {
        heading: group.heading,
        items: [...prefix, ...rest].slice(0, limit),
      };
    })
    .filter((group) => group.items.length > 0);
}

export function matchRange(
  label: string,
  query: string,
): [number, number] | undefined {
  const search = normalizeStudySearch(query);
  if (!search) return undefined;
  const chars = [...label];
  const folded: string[] = [];
  const starts: number[] = [];
  let offset = 0;
  for (const char of chars) {
    const plain = char.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    for (const part of plain) {
      folded.push(part);
      starts.push(offset);
    }
    offset += char.length;
  }
  const text = folded.join("");
  for (const needle of [search, ...search.split(" ")]) {
    const at = text.indexOf(needle);
    if (at < 0) continue;
    const last = at + needle.length - 1;
    let stop = starts[last]!;
    const lastChar = [...label.slice(stop)][0] ?? "";
    stop += lastChar.length;
    return [starts[at]!, stop];
  }
  return undefined;
}
