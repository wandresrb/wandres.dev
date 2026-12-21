constructor(ctx: DurableObjectState, env: Env) {
  super(ctx, env);
  // la plataforma contesta pong a cada ping sin despertar al objeto
  ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
}
