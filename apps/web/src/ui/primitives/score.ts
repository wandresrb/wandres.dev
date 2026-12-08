const CONTINUE_MATCH = 1;
const SPACE_WORD_JUMP = 0.9;
const NON_SPACE_WORD_JUMP = 0.8;
const CHARACTER_JUMP = 0.17;
const TRANSPOSITION = 0.1;
const PENALTY_SKIPPED = 0.999;
const PENALTY_CASE_MISMATCH = 0.9999;
const PENALTY_NOT_COMPLETE = 0.99;

const GAPS = '\\/_+.#"@[({&';
const isGap = (c: string) => c !== "" && GAPS.includes(c);
const isSpace = (c: string) => c === "-" || (c !== "" && c.trim() === "");
const count = (text: string, is: (c: string) => boolean) =>
  [...text].filter(is).length;

function inner(
  text: string,
  query: string,
  lowerText: string,
  lowerQuery: string,
  textIndex: number,
  queryIndex: number,
  memo: Map<number, number>,
): number {
  if (queryIndex === query.length) {
    return textIndex === text.length ? CONTINUE_MATCH : PENALTY_NOT_COMPLETE;
  }
  const key = textIndex * (query.length + 1) + queryIndex;
  const cached = memo.get(key);
  if (cached !== undefined) return cached;

  const char = lowerQuery.charAt(queryIndex);
  let index = lowerText.indexOf(char, textIndex);
  let high = 0;

  while (index >= 0) {
    let score = inner(
      text,
      query,
      lowerText,
      lowerQuery,
      index + 1,
      queryIndex + 1,
      memo,
    );
    if (score > high) {
      const before = text.slice(textIndex, index - 1);
      if (index === textIndex) {
        score *= CONTINUE_MATCH;
      } else if (isGap(text.charAt(index - 1))) {
        score *= NON_SPACE_WORD_JUMP;
        if (textIndex > 0) score *= PENALTY_SKIPPED ** count(before, isGap);
      } else if (isSpace(text.charAt(index - 1))) {
        score *= SPACE_WORD_JUMP;
        if (textIndex > 0) score *= PENALTY_SKIPPED ** count(before, isSpace);
      } else {
        score *= CHARACTER_JUMP;
        if (textIndex > 0) score *= PENALTY_SKIPPED ** (index - textIndex);
      }
      if (text.charAt(index) !== query.charAt(queryIndex)) {
        score *= PENALTY_CASE_MISMATCH;
      }
    }

    const nextChar = lowerQuery.charAt(queryIndex + 1);
    const previous = lowerText.charAt(index - 1);
    if (
      (score < TRANSPOSITION && previous === nextChar) ||
      (nextChar === char && previous !== char)
    ) {
      const transposed =
        inner(
          text,
          query,
          lowerText,
          lowerQuery,
          index + 1,
          queryIndex + 2,
          memo,
        ) * TRANSPOSITION;
      if (transposed > score) score = transposed;
    }

    if (score > high) high = score;
    index = lowerText.indexOf(char, index + 1);
  }

  memo.set(key, high);
  return high;
}

function normalize(value: string): string {
  return [...value.toLowerCase()].map((c) => (isSpace(c) ? " " : c)).join("");
}

export function score(
  text: string,
  query: string,
  keywords: string[] = [],
): number {
  const haystack = keywords.length ? `${text} ${keywords.join(" ")}` : text;
  return inner(
    haystack,
    query,
    normalize(haystack),
    normalize(query),
    0,
    0,
    new Map(),
  );
}
