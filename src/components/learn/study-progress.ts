import type { LearningPosition } from "@lib/contract/index";
import { apiSend } from "@lib/api/client";
import { readAccountHint } from "@lib/account-hint";
import { studyDeviceId } from "@lib/study/device";
import { positionEvent } from "@lib/study/study-store";

interface MomentData {
  trackId: string;
  lessonId: string;
  topicId?: string | undefined;
  momentId?: string | undefined;
  position: string;
  href: string;
  title: string;
  reading: boolean;
}

function momentData(root: HTMLElement): MomentData | undefined {
  const d = root.dataset;
  if (!d.trackId || !d.lessonId || !d.position) return undefined;
  return {
    trackId: d.trackId,
    lessonId: d.lessonId,
    topicId: d.topicId,
    momentId: d.momentId,
    position: d.position,
    href: d.href ?? location.pathname,
    title: d.title ?? document.title,
    reading: d.reading === "true" && !!d.topicId && !!d.momentId,
  };
}

function savePosition(m: MomentData) {
  const position: LearningPosition = {
    trackId: m.trackId,
    lessonId: m.lessonId,
    mode: "route",
    route: { journeyId: "principal", stepId: m.lessonId, position: m.position },
    href: m.href,
    title: m.title,
    updatedAt: new Date().toISOString(),
  };
  return apiSend("/api/progress/events/batch", {
    events: [positionEvent(position)],
  });
}

function completeReading(m: MomentData) {
  return apiSend(
    "/api/study/moments/events",
    {
      events: [
        {
          eventId: crypto.randomUUID(),
          deviceId: studyDeviceId(),
          topicId: m.topicId,
          momentId: m.momentId,
          occurredAt: new Date().toISOString(),
        },
      ],
    },
    { keepalive: true },
  );
}

export function initStudyProgress() {
  const root = document.querySelector<HTMLElement>("[data-moment]");
  const moment = root && momentData(root);
  if (!moment || !readAccountHint(document.cookie)) return;
  void savePosition(moment).catch(() => undefined);
  if (!moment.reading) return;
  let sent = false;
  document.addEventListener("click", (event) => {
    const next = (event.target as Element).closest("[data-moment-next]");
    if (!next || sent) return;
    sent = true;
    void completeReading(moment).catch(() => undefined);
  });
}
