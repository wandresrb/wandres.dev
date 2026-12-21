/* un invitado descubre si corre virtualizado y bajo qué hipervisor */
static void detectar_hipervisor(void)
{
	u32 eax, sig[3];

	if (!(cpuid_ecx(1) & (1u << 31)))   /* bit "hypervisor present" */
		return;                     /* corremos sobre metal desnudo */

	cpuid(0x40000000, &eax, &sig[0], &sig[1], &sig[2]);
	/* sig deletrea la firma: KVMKVMKVM, Microsoft Hv, XenVMMXenVMM ... */
}
