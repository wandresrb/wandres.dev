typedef struct Zctx Zctx;
Zctx  *zctx_new(void);
void   zctx_free(Zctx *ctx);
int    zctx_compress(Zctx *ctx, const uint8_t *in, size_t n,
                     uint8_t *out, size_t cap, size_t *escritos);
