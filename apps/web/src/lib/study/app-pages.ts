import { getCollection } from "astro:content";
import { STUDY_HOME } from "@lib/app-paths";
import type { StudyTopic } from "@lib/contract/study";
import { studyRoutes, type StudyRoute } from "../../components/study/types";
import { studyCatalog } from "./catalog";
import { momentHref, temaHref } from "./courses";
import { progressMetaFile } from "./progress-meta";
import { studySearchIndex } from "./search";
import type { ReviewActivity } from "./review-catalog";
import { studyTopics } from "./topics";
import { studyTemas } from "./temas";
import { paraCliente, type TemaArmado } from "./tema-model";

export interface AppPages {
  metaUrl: string;
  searchIndexUrl: string;
  topics: StudyTopic[];
  temas: TemaArmado[];
  study: { routes: StudyRoute[] };
  review: { catalog: ReviewActivity[] };
}

export async function appPages(): Promise<AppPages> {
  const [pilots, { url: metaUrl }, catalog, activities, search, temas] =
    await Promise.all([
      studyTopics(),
      progressMetaFile(),
      studyCatalog(),
      getCollection("studyActivities"),
      studySearchIndex(),
      studyTemas(),
    ]);

  const review: ReviewActivity[] = pilots.flatMap(({ topic, activities }) =>
    activities.map((activity) => ({
      activity,
      title: topic.title,
      href: momentHref(
        topic,
        topic.moments.find((m) => m.activityId === activity.id)!.id,
      ),
    })),
  );
  for (const { tema, ejercicios, formas } of temas)
    for (const activity of ejercicios) {
      const concepto =
        activity.mastery?.concepts[0]?.concept ??
        formas.find((f) => f.isomorfos.includes(activity))?.concepto;
      const seccion = tema.secciones.find(
        (s) => s.etapa === "teoria" && s.concepto === concepto,
      );
      review.push({
        activity: paraCliente(activity),
        figura: activity.figura,
        title: seccion ? `${tema.title} · ${seccion.title}` : tema.title,
        href: `${temaHref(tema)}${seccion ? `#${seccion.id}` : ""}`,
      });
    }
  for (const { data } of activities) {
    if (
      data.placement === "before" ||
      review.some((e) => e.activity.id === data.id)
    )
      continue;
    review.push({
      activity: { ...data, answer: data.correctChoiceId },
      title: data.prompt,
      href: STUDY_HOME,
    });
  }

  return {
    metaUrl,
    searchIndexUrl: search.url,
    topics: pilots.map((p) => p.topic),
    temas,
    study: { routes: studyRoutes(catalog) },
    review: { catalog: review },
  };
}
