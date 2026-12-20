import type { ReviewItemState } from "@lib/contract/index";
import type { StudyActivity } from "@lib/contract/study";
import type { Figura } from "./tema-model";
import { ofrecerIsomorfo, type Intento } from "./tema-isomorfos";
export interface ReviewActivity {
  activity: StudyActivity;
  href: string;
  title: string;
  figura?: Figura | undefined;
}

export function labIsomorph(
  entry: ReviewActivity,
  catalog: ReviewActivity[],
  attempts: readonly Intento[],
  now = new Date(),
): ReviewActivity {
  const forms = entry.activity.mastery?.concepts;
  if (!forms) return entry;
  const sameForm = catalog.filter((e) =>
    forms.every((f) =>
      e.activity.mastery?.concepts.some(
        (c) => c.concept === f.concept && c.form === f.form,
      ),
    ),
  );
  const offer = ofrecerIsomorfo(
    sameForm.map((e) => e.activity.id),
    attempts,
    now,
  );
  return offer.estado === "agotado"
    ? entry
    : (sameForm.find((e) => e.activity.id === offer.id) ?? entry);
}
export function resolveReview(
  item: ReviewItemState,
  catalog: ReviewActivity[],
) {
  if (item.app === "desktop" || item.itemKind === "skill")
    return { status: "desktop" as const };
  const entry = catalog.find((e) => e.activity.id === item.ref);
  return entry
    ? { status: "ready" as const, entry }
    : { status: "missing" as const };
}
