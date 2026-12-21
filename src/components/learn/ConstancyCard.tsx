/** @jsxImportSource @solidjs/web */
import { createSignal, For, onSettled, Show } from "solid-js";
import type { Achievements } from "../../lib/achievements-schema";
import { ActivityCalendar } from "@ui/solid/activity-calendar";
import { Button } from "@ui/solid/button";
import { weekDots } from "../../lib/study/study-view";
import { constancyMessage, saveConstancyZone } from "../../lib/api/constancy";
export default function ConstancyCard(props: {
  constancy: Achievements["constancy"];
  compact?: boolean;
}) {
  const [zone, setZone] = createSignal("UTC"),
    [busy, setBusy] = createSignal(false),
    [editing, setEditing] = createSignal(false);
  onSettled(() => {
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  });
  const state = () => props.constancy;
  async function save() {
    setBusy(true);
    try {
      if (await saveConstancyZone(zone())) location.reload();
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      aria-labelledby="racha"
      class={[
        "flex min-w-0 flex-col rounded-xl border border-border bg-card p-5",
        props.compact ? "gap-2.5" : "flex-[2_1_18.75rem] gap-3",
      ]}
    >
      <h2
        id="racha"
        class={
          props.compact ? "type-label text-muted-foreground" : "type-title-sm"
        }
      >
        Racha
      </h2>
      <Show when={state()}>
        {(s) => (
          <>
            <Show when={s().zone && props.compact}>
              <p>
                <strong class="type-title font-mono tabular-nums">
                  {s().current}
                </strong>{" "}
                <span class="text-secondary-foreground">
                  {s().current === 1 ? "día" : "días"}
                </span>
              </p>
              <ol
                aria-label="Esta semana"
                class="m-0 grid list-none grid-cols-7 gap-1 p-0"
              >
                <For each={weekDots(s().days, s().today)}>
                  {(day) => (
                    <li
                      aria-label={
                        (day.studied ? "Estudiaste" : "No estudiaste") +
                        (day.today ? " · hoy" : "")
                      }
                      class="flex flex-col items-center gap-1"
                    >
                      <span
                        class={[
                          "size-3 rounded-full border",
                          day.studied
                            ? "border-foreground bg-foreground"
                            : "border-input",
                        ]}
                      />
                      <span
                        class={[
                          "type-caption text-muted-foreground",
                          { "font-semibold": day.today },
                        ]}
                      >
                        {day.letter}
                      </span>
                    </li>
                  )}
                </For>
              </ol>
            </Show>
            <Show when={s().zone && !props.compact}>
              <p>
                <strong class="type-title font-mono tabular-nums">
                  {s().current}
                </strong>{" "}
                días activos en tu racha
              </p>
              <p class="type-caption text-muted-foreground">
                Récord: {s().longest} días activos ·{" "}
                {s().restAvailable
                  ? "Descanso semanal disponible"
                  : "Descanso semanal utilizado"}
              </p>
              <Show when={!props.compact}>
                <ActivityCalendar
                  days={s().days.map((d) => ({
                    date: d.date,
                    level: 1 as const,
                  }))}
                  end={s().days.reduce(
                    (latest, d) => (d.date > latest ? d.date : latest),
                    s().today,
                  )}
                  today={s().today}
                  weeks={12}
                  levelLabels={[
                    "Sin actividad válida",
                    "Día activo",
                    "Día activo",
                    "Día activo",
                  ]}
                />
              </Show>
              <p class="type-caption text-muted-foreground">
                Zona: {s().zone}.{" "}
                <button
                  class="min-h-11 underline focus-ring"
                  onClick={() => {
                    setZone(s().zone!);
                    setEditing(true);
                  }}
                >
                  Cambiar zona
                </button>
              </p>
              <Show when={s().pendingZone}>
                <p class="type-caption">
                  Cambio a {s().pendingZone} pendiente para el próximo día.
                </p>
              </Show>
            </Show>
            <Show when={!s().zone || editing()}>
              <label class="flex flex-col gap-2 type-label">
                Zona horaria de tu cuenta
                <input
                  class="min-h-11 rounded-md border border-input bg-background px-3"
                  value={zone()}
                  onInput={(e) => setZone(e.currentTarget.value)}
                />
              </label>
              <Button
                disabled={busy()}
                class="self-start"
                onClick={() => void save()}
              >
                {busy()
                  ? "Guardando…"
                  : s().zone
                    ? "Guardar zona"
                    : "Activar constancia"}
              </Button>
              <p class="type-caption text-muted-foreground">
                La constancia empieza al confirmar tu zona. Los cambios se
                aplican al siguiente día y no modifican fechas anteriores.
              </p>
            </Show>
          </>
        )}
      </Show>
      <p class="type-caption text-muted-foreground">
        {props.compact
          ? "Un día de descanso por semana no la corta."
          : "Un descanso automático por semana, de lunes a domingo, conserva la racha sin sumar un día activo. El segundo día completo sin actividad la corta."}
      </p>
      <Show when={!props.compact}>
        <p class="type-caption text-muted-foreground">
          Cuenta una comprobación nueva aprobada, un ejercicio distinto
          verificado o un repaso pendiente, incluso si necesitas repetirlo. Los
          eventos pendientes de la app de wandres cuentan al sincronizarse; no
          rellenan días anteriores.
        </p>
      </Show>
      <p role="status" class="type-caption">
        {constancyMessage()}
      </p>
    </section>
  );
}
