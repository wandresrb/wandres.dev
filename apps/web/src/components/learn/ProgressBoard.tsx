/** @jsxImportSource @solidjs/web */
import { STUDY_HOME } from "@lib/app-paths";
import { BarChart } from "@ui/solid/bar-chart";
import { DistributionBar } from "@ui/solid/distribution-bar";
import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type {
  EvidenceRow,
  RouteAdvance,
  WeekCount,
} from "@lib/study/progress-view";
import RouteMark from "./RouteMark";
import { styled } from "@ui/solid/style";

const CARD =
  "flex min-w-0 flex-col gap-3.5 rounded-xl border border-border bg-card px-5 py-4.5";
const LINK =
  "inline-flex min-h-11 items-center self-start text-primary underline-offset-4 hover:underline focus-ring";

const cn = (...classes: (string | false | undefined)[]) =>
  classes.filter(Boolean).join(" ");

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

function Card(props: {
  id: string;
  title: string;
  aside?: JSX.Element;
  class?: string | undefined;
  children: JSX.Element;
}) {
  return (
    <section aria-labelledby={props.id} class={cn(CARD, props.class)}>
      <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id={props.id} class="grow type-title-sm">
          {props.title}
        </h2>
        {props.aside}
      </div>
      {props.children}
    </section>
  );
}

export function AdvanceCard(props: {
  routes: RouteAdvance[];
  weekly: WeekCount[];
  class?: string | undefined;
}) {
  const peak = () =>
    props.weekly.reduce((top, week) => (week.value > top.value ? week : top));
  const label = () =>
    `Comprobaciones por semana en las últimas 8 semanas. Esta semana: ${props.weekly.at(-1)?.value}. Máximo: ${peak().value}, la semana del ${peak().label}.`;

  return (
    <Card id="avance" title="Avance" class={props.class}>
      <Show
        when={props.routes.length}
        fallback={
          <div class="flex flex-col gap-1">
            <p class="type-body-sm text-secondary-foreground">
              Todavía no has empezado ninguna ruta.
            </p>
            <a href={STUDY_HOME} class={LINK}>
              Explorar rutas →
            </a>
          </div>
        }
      >
        <ul
          aria-label="Por ruta"
          class="m-0 list-none border-t border-border p-0"
        >
          <For each={props.routes}>
            {(route) => (
              <li>
                <a
                  href={route.current?.href ?? route.track.href}
                  class="grid min-h-15 grid-cols-[minmax(0,1fr)_10rem] items-center gap-4 border-b border-border px-2.5 py-2 transition-colors hover:bg-muted focus-ring"
                >
                  <span class="flex min-w-0 items-start gap-3">
                    <RouteMark
                      mark={route.track.mark}
                      class="mt-0.5 size-5 shrink-0"
                    />
                    <span class="flex min-w-0 flex-col">
                      <span class="font-semibold">{route.track.name}</span>
                      <span class="truncate type-caption text-muted-foreground">
                        {route.current
                          ? `En curso: ${route.current.title}`
                          : "Sin posición guardada"}
                      </span>
                    </span>
                  </span>
                  <span class="flex flex-col gap-1">
                    <span class="h-1 overflow-hidden rounded-full bg-border">
                      <span
                        class="block h-full bg-gold"
                        ref={styled(() => ({
                          width: `${Math.round((route.done / Math.max(route.track.total, 1)) * 100)}%`,
                        }))}
                      />
                    </span>
                    <span class="type-data text-secondary-foreground">
                      {route.done} de {route.track.total} lecciones
                    </span>
                  </span>
                </a>
              </li>
            )}
          </For>
        </ul>
      </Show>
      <div class="mt-auto flex flex-col gap-3">
        <h3 class="type-label">Comprobaciones por semana</h3>
        <Show
          when={peak().value}
          fallback={
            <p class="type-caption text-muted-foreground">
              Sin comprobaciones en las últimas 8 semanas.
            </p>
          }
        >
          <BarChart
            data={props.weekly.map(({ label, value }) => ({ label, value }))}
            columns={["Semana", "Comprobaciones"]}
            aria-label={label()}
          />
        </Show>
      </div>
    </Card>
  );
}

export function EvidenceCard(props: {
  summary: { total: number; ok: number; review: number; recent: EvidenceRow[] };
  class?: string | undefined;
}) {
  const summary = () => props.summary;
  return (
    <Card
      id="evid"
      title="Evidencia reciente"
      class={props.class}
      aside={
        <span class="type-data text-muted-foreground">
          {plural(summary().total, "comprobación", "comprobaciones")}
        </span>
      }
    >
      <Show
        when={summary().total}
        fallback={
          <div class="flex flex-col gap-1">
            <p class="type-body-sm text-secondary-foreground">
              Todavía no tienes comprobaciones. Aparecen cuando respondes las
              preguntas al final de una lección.
            </p>
            <a href={STUDY_HOME} class={LINK}>
              Ir a estudiar →
            </a>
          </div>
        }
      >
        <DistributionBar
          segments={[
            { label: "ok", value: summary().ok, tone: "success" },
            { label: "revisar", value: summary().review, tone: "warning" },
          ]}
          aria-label={`${summary().ok} comprobaciones ok y ${summary().review} para revisar.`}
        />
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-sm">
            <thead>
              <tr class="text-left text-muted-foreground">
                <th class="px-2 py-1.5 font-medium">Comprobación</th>
                <th class="px-2 py-1.5 font-medium">Lección</th>
                <th class="px-2 py-1.5 font-medium">Resultado</th>
                <th class="px-2 py-1.5 text-right font-medium">Cuándo</th>
              </tr>
            </thead>
            <tbody>
              <For each={summary().recent}>
                {(row) => (
                  <tr class="border-t border-border align-top">
                    <td class="max-w-64 p-2">
                      <Show
                        when={row.href}
                        fallback={
                          <span class="line-clamp-2 text-muted-foreground">
                            {row.label}
                          </span>
                        }
                      >
                        {(href) => (
                          <a
                            href={href()}
                            class="line-clamp-2 text-muted-foreground hover:text-foreground focus-ring"
                          >
                            <Show when={row.verified}>
                              <span class="type-step">Ejercicio</span>{" "}
                            </Show>
                            {row.label}
                          </a>
                        )}
                      </Show>
                    </td>
                    <td class="p-2 text-secondary-foreground">
                      {row.lessonTitle}
                    </td>
                    <td
                      class={cn(
                        "p-2 font-semibold",
                        row.passed ? "text-success" : "text-warning",
                      )}
                    >
                      {row.passed ? "ok" : "revisar"}
                    </td>
                    <td class="whitespace-nowrap p-2 text-right type-data text-muted-foreground">
                      {row.when}
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </Show>
    </Card>
  );
}
