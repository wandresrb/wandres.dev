import { Buffer } from "node:buffer";
import { createHmac } from "node:crypto";

export default {
  async fetch(): Promise<Response> {
    const firma = createHmac("sha256", "secreto")
      .update("mensaje")
      .digest("hex");
    const b64 = Buffer.from("hola edge").toString("base64");
    return Response.json({ firma, b64 });
  },
};
