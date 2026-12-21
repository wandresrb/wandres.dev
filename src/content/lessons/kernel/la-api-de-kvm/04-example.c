/* codigo maquina x86 de 16 bits: suma AL += BL, escribe a puerto 0x3f8, HLT */
const uint8_t code[] = {
	0xba, 0xf8, 0x03,   /* mov dx, 0x3f8   ; puerto serie */
	0x00, 0xd8,         /* add al, bl                      */
	0x04, '0',          /* add al, '0'     ; a ASCII       */
	0xee,               /* out dx, al      ; provoca VM exit de E/S */
	0xf4,               /* hlt                              */
};

void *mem = mmap(NULL, 0x1000, PROT_READ | PROT_WRITE,
		 MAP_SHARED | MAP_ANONYMOUS, -1, 0);
memcpy(mem, code, sizeof(code));

struct kvm_userspace_memory_region region = {
	.slot            = 0,
	.guest_phys_addr = 0x1000,          /* donde lo vera el invitado */
	.memory_size     = 0x1000,          /* una pagina */
	.userspace_addr  = (uint64_t)mem,   /* donde vive en el anfitrion */
};
ioctl(vmfd, KVM_SET_USER_MEMORY_REGION, &region);
