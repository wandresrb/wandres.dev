/* include/uapi/linux/bpf.h: la instrucción de la máquina virtual */
struct bpf_insn {
	__u8	code;		/* operación: clase, tamaño, modo */
	__u8	dst_reg:4;	/* registro destino */
	__u8	src_reg:4;	/* registro fuente */
	__s16	off;		/* desplazamiento con signo */
	__s32	imm;		/* constante inmediata con signo */
};
