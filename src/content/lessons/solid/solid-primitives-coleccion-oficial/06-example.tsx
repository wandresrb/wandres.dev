import { createSignal } from "solid-js";
import { createMediaQuery } from "@solid-primitives/media";
import { createEventListener } from "@solid-primitives/event-listener";
import { makePersisted } from "@solid-primitives/storage";
import { debounce } from "@solid-primitives/scheduled";

function Editor() {
  const compacto = createMediaQuery("(max-width: 640px)");
  const [borrador, setBorrador] = makePersisted(createSignal(""), { name: "nota" });
  const guardar = debounce((t: string) => enviarAlServidor(t), 500);

  createEventListener(window, "keydown", (e) => {
    if (e.key === "Escape") setBorrador("");   // se limpia solo al desmontar
  });

  return (
    <textarea
      classList={{ compacto: compacto() }}
      value={borrador()}
      onInput={(e) => { setBorrador(e.currentTarget.value); guardar(e.currentTarget.value); }}
    />
  );
}
