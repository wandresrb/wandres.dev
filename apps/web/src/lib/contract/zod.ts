import { z } from "zod";

if (typeof (globalThis as { window?: unknown }).window !== "undefined")
  z.config({ jitless: true });

export { z };
