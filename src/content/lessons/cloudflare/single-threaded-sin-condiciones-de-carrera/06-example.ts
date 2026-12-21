export class Sesion extends DurableObject {
  private datos!: Estado;
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.datos = (await ctx.storage.get<Estado>("datos")) ?? inicial();
    });
  }
}
