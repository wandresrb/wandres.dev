/* arch/x86/include/asm/kasan.h */
#define KASAN_SHADOW_OFFSET      _AC(0xdffffc0000000000, UL)
#define KASAN_SHADOW_SCALE_SHIFT 3

/* mm/kasan/kasan.h: cada direccion se resume en un byte de sombra */
static inline void *kasan_mem_to_shadow(const void *addr)
{
	return (void *)((unsigned long)addr >> KASAN_SHADOW_SCALE_SHIFT)
		+ KASAN_SHADOW_OFFSET;
}
