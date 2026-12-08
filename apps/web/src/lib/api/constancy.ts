import { createSignal } from "solid-js";
import { apiSend } from "./client";
import { reloadApi } from "./resources";

const [message, setMessage] = createSignal("");

export const constancyMessage = message;

export async function saveConstancyZone(zone: string): Promise<boolean> {
  setMessage("");
  try {
    const response = await apiSend(
      "/api/achievements/settings",
      { zone },
      { method: "PUT" },
    );
    if (response.status === 401) {
      reloadApi();
      return false;
    }
    if (!response.ok) {
      setMessage(
        "No pudimos guardar la zona. Usa una zona IANA, por ejemplo America/Bogota.",
      );
      return false;
    }
    reloadApi();
    setMessage(
      "Zona guardada. Los cambios posteriores se aplican al próximo día.",
    );
    return true;
  } catch {
    setMessage("No pudimos guardar. Revisa tu conexión e inténtalo de nuevo.");
    return false;
  }
}
