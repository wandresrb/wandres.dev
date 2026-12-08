import { describe, expect, test } from "bun:test";
import {
  buildStudyTracks,
  type LessonSource,
  type TrackSource,
} from "./graph-model";

const track = (id: string, requires: string[] = []): TrackSource => ({
  id,
  data: { title: id, description: id, requires },
});
const lesson = (
  id: string,
  level: number,
  order: number,
  position?: string | undefined,
): LessonSource => ({
  id,
  data: {
    title: id,
    description: id,
    level,
    order,
    position,
  },
});

describe("buildStudyTracks", () => {
  test("deriva el recorrido por nivel y orden", () => {
    const [rust] = buildStudyTracks({
      tracks: [track("rust")],
      lessons: [
        lesson("rust/tres", 2, 1),
        lesson("rust/dos", 1, 2),
        lesson("rust/uno", 1, 1),
      ],
    });
    expect(rust?.lessons.map((entry) => entry.slug)).toEqual([
      "uno",
      "dos",
      "tres",
    ]);
  });

  test("separa Rust y Neovim sin perder sus posiciones editoriales", () => {
    const tracks = buildStudyTracks({
      tracks: [track("rust"), track("neovim")],
      lessons: [
        lesson("neovim/modelo-modal", 0, 3, "0.3"),
        lesson("rust/ownership", 1, 1, "1.1"),
        lesson("neovim/por-que-neovim", 0, 1, "0.1"),
      ],
    });
    expect(tracks.find(({ id }) => id === "neovim")?.lessons).toEqual([
      expect.objectContaining({ id: "neovim/por-que-neovim", position: "0.1" }),
      expect.objectContaining({ id: "neovim/modelo-modal", position: "0.3" }),
    ]);
    expect(tracks.find(({ id }) => id === "rust")?.lessons).toHaveLength(1);
  });

  test("rechaza posiciones duplicadas", () => {
    expect(() =>
      buildStudyTracks({
        tracks: [track("rust")],
        lessons: [
          lesson("rust/uno", 1, 1, "1.1"),
          lesson("rust/dos", 1, 2, "1.1"),
        ],
      }),
    ).toThrow("Posición duplicada");
  });

  test("rechaza tracks duplicados", () => {
    expect(() =>
      buildStudyTracks({
        tracks: [track("neovim"), track("neovim")],
        lessons: [],
      }),
    ).toThrow("Track duplicado");
  });

  test("la carpeta decide la ruta de la lección", () => {
    const [rust] = buildStudyTracks({
      tracks: [track("rust")],
      lessons: [lesson("rust/uno", 1, 1)],
    });
    expect(rust?.lessons.map((entry) => entry.trackId)).toEqual(["rust"]);
    expect(() =>
      buildStudyTracks({
        tracks: [track("rust")],
        lessons: [lesson("go/uno", 1, 1)],
      }),
    ).toThrow("Lección fuera de un track conocido");
  });

  test("normaliza y valida los prerrequisitos de tracks", () => {
    const tracks = buildStudyTracks({
      tracks: [track("memory"), track("rust", ["memory"])],
      lessons: [],
    });
    expect(tracks.find(({ id }) => id === "rust")?.requires).toEqual([
      "memory",
    ]);
    expect(() =>
      buildStudyTracks({
        tracks: [track("rust", ["missing"])],
        lessons: [],
      }),
    ).toThrow("Prerrequisito inexistente");
  });

  test("rechaza ciclos entre prerrequisitos obligatorios", () => {
    expect(() =>
      buildStudyTracks({
        tracks: [track("rust", ["tauri"]), track("tauri", ["rust"])],
        lessons: [],
      }),
    ).toThrow("Ciclo de prerrequisitos");
  });
});
