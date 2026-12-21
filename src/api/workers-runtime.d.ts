declare module "cloudflare:workers" {
  export const env: unknown;
  export function waitUntil(promise: Promise<unknown>): void;
  export abstract class DurableObject {
    protected ctx: {
      acceptWebSocket(socket: WebSocket): void;
      getWebSockets(): WebSocket[];
    };
    constructor(ctx: unknown, env: unknown);
  }
}

declare class WebSocketPair {
  0: WebSocket;
  1: WebSocket;
}
interface ResponseInit {
  webSocket?: WebSocket | null;
}
