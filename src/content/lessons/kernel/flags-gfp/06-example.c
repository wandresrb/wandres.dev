gfp_t gfp = puede_bloquear ? GFP_KERNEL : GFP_ATOMIC;

if (gfpflags_allow_blocking(gfp))
	might_sleep();      /* documenta y verifica el contrato en runtime */
