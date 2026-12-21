type Glob = Readonly<Record<string, unknown>>;

const text = (value: unknown, path: string): string => {
  if (typeof value !== "string") throw new Error(`${path} is not a text file`);
  return value.replace(/\n$/, "");
};

export function readText(glob: Glob, path: string): string {
  if (!(path in glob)) throw new Error(`${path} does not exist`);
  return text(glob[path], path);
}

export function readFolder(glob: Glob, dir: string): Record<string, string> {
  const entries = Object.entries(glob)
    .filter(([path]) => path.startsWith(dir))
    .map(([path, value]) => [path.slice(dir.length), text(value, path)]);
  if (!entries.length) throw new Error(`${dir} has no files`);
  return Object.fromEntries(entries);
}
