// SpotLightShadow.updateMatrices, textualmente:
const fov = RAD2DEG * 2 * light.angle * this.focus;
const aspect = ( this.mapSize.width / this.mapSize.height ) * this.aspect;
const far = light.distance || camera.far;
