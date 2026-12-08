import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  Rating,
  State,
  type Card,
  type Grade,
} from "ts-fsrs";
import type { ReviewEvent, ReviewItemState } from "../index";

export const reviewSchedulerParameters = generatorParameters({
  request_retention: 0.9,
  maximum_interval: 36500,
  enable_fuzz: false,
  enable_short_term: true,
});

const scheduler = fsrs(reviewSchedulerParameters);

const grades: Record<
  Extract<ReviewEvent, { kind: "review.result" }>["rating"],
  Grade
> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
};

const states: Record<State, ReviewItemState["state"]> = {
  [State.New]: "new",
  [State.Learning]: "learning",
  [State.Review]: "review",
  [State.Relearning]: "relearning",
};

const kindRank: Record<ReviewEvent["kind"], number> = {
  "review.item_added": 0,
  "review.result": 1,
  "review.item_retired": 2,
};

export function compareReviewEvents(a: ReviewEvent, b: ReviewEvent) {
  const byTime = Date.parse(a.occurredAt) - Date.parse(b.occurredAt);
  if (byTime !== 0) return byTime;
  const byKind = kindRank[a.kind] - kindRank[b.kind];
  if (byKind !== 0) return byKind;
  return a.eventId < b.eventId ? -1 : a.eventId > b.eventId ? 1 : 0;
}

type Item = {
  added: Extract<ReviewEvent, { kind: "review.item_added" }>;
  card: Card;
  retired: boolean;
};

export function reviewItems(events: readonly ReviewEvent[]): ReviewItemState[] {
  const unique = new Map<string, ReviewEvent>();
  for (const event of events) unique.set(event.eventId, event);
  const ordered = [...unique.values()].sort(compareReviewEvents);

  const items = new Map<string, Item>();
  for (const event of ordered) {
    const item = items.get(event.itemId);
    const at = new Date(event.occurredAt);
    if (event.kind === "review.item_added") {
      if (item) item.retired = false;
      else
        items.set(event.itemId, {
          added: event,
          card: createEmptyCard(at),
          retired: false,
        });
    } else if (!item) {
      continue;
    } else if (event.kind === "review.item_retired") {
      item.retired = true;
    } else {
      item.card = scheduler.next(item.card, at, grades[event.rating]).card;
    }
  }

  return [...items.values()]
    .filter((item) => !item.retired)
    .map(({ added, card }) => ({
      itemId: added.itemId,
      itemKind: added.itemKind,
      app: added.app,
      ref: added.ref,
      revision: added.revision,
      state: states[card.state],
      due: card.due.toISOString(),
      reps: card.reps,
      lapses: card.lapses,
      stability: card.stability,
      difficulty: card.difficulty,
      ...(card.last_review && { lastReview: card.last_review.toISOString() }),
    }));
}

export function reviewQueue(events: readonly ReviewEvent[], at: Date) {
  const items = reviewItems(events).sort(
    (a, b) =>
      Date.parse(a.due) - Date.parse(b.due) || (a.itemId < b.itemId ? -1 : 1),
  );
  const due = items.filter((item) => Date.parse(item.due) <= at.getTime());
  const upcoming = items.filter((item) => Date.parse(item.due) > at.getTime());
  return { at: at.toISOString(), due, upcoming };
}
