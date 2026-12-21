import { createMediaQuery } from "@solid-primitives/media";
import { createEventListener } from "@solid-primitives/event-listener";
import { debounce, throttle } from "@solid-primitives/scheduled";
import { makePersisted } from "@solid-primitives/storage";

const oscuro = createMediaQuery("(prefers-color-scheme: dark)");
const buscar = debounce((q: string) => lanzar(q), 300);
