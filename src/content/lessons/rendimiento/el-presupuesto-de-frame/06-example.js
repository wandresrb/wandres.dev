const { porcentajePerdido } = await medirFluidez(1500);
if (porcentajePerdido > 15) {
document.documentElement.dataset.animacion = 'reducida';
}
