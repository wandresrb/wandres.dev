/* arch/x86: ¿expone esta CPU la virtualización asistida por hardware? */
static bool cpu_tiene_vmx(void)
{
	u32 ecx = cpuid_ecx(1);        /* hoja 1 de CPUID, registro ECX */
	return ecx & (1u << 5);        /* bit 5 = VMX en Intel */
}

static bool cpu_tiene_svm(void)
{
	u32 ecx = cpuid_ecx(0x80000001); /* hoja extendida de AMD */
	return ecx & (1u << 2);          /* bit 2 = SVM en AMD */
}
