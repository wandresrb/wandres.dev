/** @jsxImportSource @solidjs/web */
import { For } from "solid-js";
import { AchievementCard } from "@ui/solid/achievement-card";
import type { Achievements } from "../../lib/achievements-schema";
import type { ProgressMetaFile } from "../../lib/study/progress-meta-client";

export default function AchievementCollection(props: {
  achievements: Achievements;
  meta: ProgressMetaFile;
  awards: {
    id: string;
    name: string;
    family: string;
    rule: string;
    src: string;
  }[];
}) {
  const earned = () => props.achievements.grants;
  const lessonOf = (id: string) => {
    const meta = props.meta;
    const lesson = Object.hasOwn(meta.lessons, id)
      ? meta.lessons[id]
      : undefined;
    return lesson
      ? {
          title: meta.topics[id]?.title ?? lesson.title,
          href: lesson.href,
        }
      : undefined;
  };
  const totals: Record<string, number> = {
    "practice-10": 10,
    "first-proof": 1,
    "first-exercise": 1,
    bridge: 1,
    "streak-3": 3,
    "streak-7": 7,
    "streak-30": 30,
    "review-10": 10,
  };
  return (
    <section
      aria-labelledby="insignias"
      class="flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-card px-5 py-4.5 font-heading"
    >
      <div class="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="insignias" class="type-title-sm">
          Insignias
        </h2>
        <span class="type-caption text-muted-foreground">
          {earned().length} de {props.awards.length} obtenidas
        </span>
      </div>
      <p class="type-caption text-muted-foreground">
        Cada insignia reconoce un hecho concreto. Las obtenidas se conservan.
      </p>
      <ul class="m-0 grid list-none grid-cols-3 gap-3 p-0 xl:grid-cols-4 2xl:grid-cols-6">
        <For each={props.awards}>
          {(award) => {
            const grant = () => earned().find((g) => g.id === award.id);
            return (
              <li data-achievement={award.id}>
                <AchievementCard
                  {...award}
                  state={
                    grant()
                      ? "earned"
                      : award.id === "course-complete" ||
                          award.id === "route-complete"
                        ? "unavailable"
                        : "locked"
                  }
                  earnedAt={grant()?.earnedAt}
                  progress={props.achievements.progress[award.id]}
                  total={totals[award.id]}
                  evidence={grant()?.evidenceRefs.map((ref) => {
                    const e = props.achievements.evidence.find(
                      (item) => item.eventId === ref,
                    );
                    const lesson = e?.lessonId
                      ? lessonOf(e.lessonId)
                      : undefined;
                    const label =
                      e?.kind === "exercise"
                        ? "Ejercicio verificado"
                        : e?.kind === "review"
                          ? "Repaso pendiente realizado"
                          : "Comprobación aprobada";
                    return {
                      label: lesson ? `${label} · ${lesson.title}` : label,
                      href: lesson?.href,
                      at: e?.acceptedAt ?? grant()!.earnedAt,
                    };
                  })}
                />
              </li>
            );
          }}
        </For>
      </ul>
      <p class="type-caption text-muted-foreground">
        Curso completado y Ruta recorrida se activarán cuando el contenido
        defina sus requisitos obligatorios.
      </p>
    </section>
  );
}
