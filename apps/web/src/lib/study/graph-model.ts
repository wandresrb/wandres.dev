export type TrackSource = {
  id: string;
  data: { title: string; description: string; requires: string[] };
};

export type LessonSource = {
  id: string;
  data: {
    id?: string | undefined;
    title: string;
    description: string;
    level: number;
    order: number;
    position?: string | undefined;
  };
};

export type BuiltLesson<TLesson extends LessonSource = LessonSource> = {
  id: string;
  slug: string;
  trackId: string;
  position: string;
  entry: TLesson;
};

export type BuiltTrack<
  TTrack extends TrackSource = TrackSource,
  TLesson extends LessonSource = LessonSource,
> = {
  id: string;
  slug: string;
  entry: TTrack;
  requires: string[];
  lessons: BuiltLesson<TLesson>[];
};

function compareLessons(a: BuiltLesson, b: BuiltLesson) {
  return (
    a.entry.data.level - b.entry.data.level ||
    a.entry.data.order - b.entry.data.order ||
    a.id.localeCompare(b.id)
  );
}

export function buildStudyTracks<
  TTrack extends TrackSource,
  TLesson extends LessonSource,
>({
  tracks,
  lessons,
}: {
  tracks: TTrack[];
  lessons: TLesson[];
}): BuiltTrack<TTrack, TLesson>[] {
  const byId = new Map<string, BuiltTrack<TTrack, TLesson>>();
  for (const entry of tracks) {
    const slug = entry.id;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`Track con ruta inválida: ${entry.id}`);
    }
    if (byId.has(entry.id)) throw new Error(`Track duplicado: ${entry.id}`);
    byId.set(entry.id, {
      id: entry.id,
      slug,
      entry,
      requires: [],
      lessons: [],
    });
  }

  const bySlug = new Map<string, string[]>();
  for (const track of byId.values()) {
    bySlug.set(track.slug, [...(bySlug.get(track.slug) ?? []), track.id]);
  }
  for (const [slug, ids] of bySlug) {
    if (ids.length > 1) {
      throw new Error(
        `Slug de track duplicado para /study/${slug}: ${ids.join(", ")}`,
      );
    }
  }
  for (const track of byId.values()) {
    track.requires = track.entry.data.requires.map((reference) => {
      if (byId.has(reference)) return reference;
      const candidates = bySlug.get(reference) ?? [];
      const [only] = candidates;
      if (candidates.length === 1 && only !== undefined) return only;
      if (candidates.length > 1) {
        throw new Error(
          `Prerrequisito ambiguo en ${track.id}: ${reference}; usa el ID completo`,
        );
      }
      throw new Error(`Prerrequisito inexistente en ${track.id}: ${reference}`);
    });
  }

  const visiting = new Set<string>();
  const visited = new Set<string>();
  function visit(trackId: string, path: string[]) {
    if (visiting.has(trackId)) {
      throw new Error(
        `Ciclo de prerrequisitos: ${[...path, trackId].join(" → ")}`,
      );
    }
    if (visited.has(trackId)) return;
    visiting.add(trackId);
    const track = byId.get(trackId)!;
    for (const requiredId of track.requires) {
      visit(requiredId, [...path, trackId]);
    }
    visiting.delete(trackId);
    visited.add(trackId);
  }
  for (const trackId of byId.keys()) visit(trackId, []);

  const lessonIds = new Set<string>();
  const positions = new Map<string, Set<string>>();
  for (const entry of lessons) {
    const [trackSlug, ...path] = entry.id.split("/");
    const track = trackSlug === undefined ? undefined : byId.get(trackSlug);
    if (trackSlug === undefined || !track || !path.length) {
      throw new Error(`Lección fuera de un track conocido: ${entry.id}`);
    }
    const trackId = trackSlug;
    const id = entry.data.id ?? `${trackSlug}/${path.join("/")}`;
    if (lessonIds.has(id)) throw new Error(`Lección duplicada: ${id}`);
    lessonIds.add(id);
    const position =
      entry.data.position ?? `${entry.data.level}.${entry.data.order}`;
    const trackPositions = positions.get(trackId) ?? new Set<string>();
    if (trackPositions.has(position)) {
      throw new Error(`Posición duplicada en ${trackId}: ${position}`);
    }
    trackPositions.add(position);
    positions.set(trackId, trackPositions);
    track.lessons.push({
      id,
      slug: path.join("/"),
      trackId,
      position,
      entry,
    });
  }

  return [...byId.values()]
    .map((track) => ({
      ...track,
      lessons: track.lessons.sort(compareLessons),
    }))
    .sort((a, b) => a.id.localeCompare(b.id));
}
