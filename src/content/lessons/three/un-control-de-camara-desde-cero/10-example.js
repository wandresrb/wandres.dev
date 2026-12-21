import * as THREE from 'three';

export class OrbitaMinima {

  constructor( camera, elemento ) {
    this.camera = camera;
    this.elemento = elemento;
    this.target = new THREE.Vector3();

    this.vueltasPorPantalla = 1;    // arrastrar el alto del lienzo equivale a una vuelta
    this.amortiguacion = 12;        // inverso de segundos: mayor, más rápido llega
    this.phiMin = 0.05;
    this.phiMax = Math.PI - 0.05;
    this.radioMin = 1;
    this.radioMax = 100;

    this._destino = new THREE.Spherical();
    this._actual = new THREE.Spherical();
    this._v = new THREE.Vector3();
    this._punteros = new Map();
    this._pellizcoPrevio = 0;

    this._v.copy( camera.position ).sub( this.target );
    this._destino.setFromVector3( this._v );
    this._actual.copy( this._destino );

    this._down = this._onDown.bind( this );
    this._move = this._onMove.bind( this );
    this._up = this._onUp.bind( this );
    this._wheel = this._onWheel.bind( this );
    this._menu = ( e ) => e.preventDefault();

    elemento.style.touchAction = 'none';
    elemento.addEventListener( 'pointerdown', this._down );
    elemento.addEventListener( 'pointermove', this._move );
    elemento.addEventListener( 'pointerup', this._up );
    elemento.addEventListener( 'pointercancel', this._up );
    elemento.addEventListener( 'wheel', this._wheel, { passive: false } );
    elemento.addEventListener( 'contextmenu', this._menu );
  }

  _onDown( e ) {
    this.elemento.setPointerCapture( e.pointerId );
    this._punteros.set( e.pointerId, new THREE.Vector2( e.clientX, e.clientY ) );
    if ( this._punteros.size === 2 ) this._pellizcoPrevio = this._distancia();
  }

  _onMove( e ) {
    const previo = this._punteros.get( e.pointerId );
    if ( previo === undefined ) return;

    const dx = e.clientX - previo.x;
    const dy = e.clientY - previo.y;
    previo.set( e.clientX, e.clientY );

    if ( this._punteros.size === 1 ) {
      const alto = this.elemento.clientHeight;
      const k = 2 * Math.PI * this.vueltasPorPantalla / alto;
      this._destino.theta -= dx * k;
      this._destino.phi -= dy * k;
      this._limitar();
    } else if ( this._punteros.size === 2 ) {
      const d = this._distancia();
      if ( this._pellizcoPrevio > 0 && d > 0 ) this._zoom( this._pellizcoPrevio / d );
      this._pellizcoPrevio = d;
    }
  }

  _onUp( e ) {
    if ( this.elemento.hasPointerCapture( e.pointerId ) ) {
      this.elemento.releasePointerCapture( e.pointerId );
    }
    this._punteros.delete( e.pointerId );
    this._pellizcoPrevio = 0;
  }

  _onWheel( e ) {
    e.preventDefault();
    let dy = e.deltaY;
    if ( e.deltaMode === 1 ) dy *= 16;        // líneas
    else if ( e.deltaMode === 2 ) dy *= 100;  // páginas
    this._zoom( Math.pow( 1.0015, dy ) );
  }

  _zoom( factor ) {
    this._destino.radius *= factor;
    this._limitar();
  }

  _distancia() {
    const [ a, b ] = [ ...this._punteros.values() ];
    return a.distanceTo( b );
  }

  _limitar() {
    this._destino.phi = THREE.MathUtils.clamp( this._destino.phi, this.phiMin, this.phiMax );
    this._destino.radius = THREE.MathUtils.clamp( this._destino.radius, this.radioMin, this.radioMax );
    this._destino.makeSafe();
  }

  update( delta ) {
    const k = 1 - Math.exp( - this.amortiguacion * delta );

    this._actual.theta += ( this._destino.theta - this._actual.theta ) * k;
    this._actual.phi += ( this._destino.phi - this._actual.phi ) * k;
    this._actual.radius += ( this._destino.radius - this._actual.radius ) * k;
    this._actual.makeSafe();

    this._v.setFromSpherical( this._actual );
    this.camera.position.copy( this.target ).add( this._v );
    this.camera.lookAt( this.target );
  }

  dispose() {
    const el = this.elemento;
    el.removeEventListener( 'pointerdown', this._down );
    el.removeEventListener( 'pointermove', this._move );
    el.removeEventListener( 'pointerup', this._up );
    el.removeEventListener( 'pointercancel', this._up );
    el.removeEventListener( 'wheel', this._wheel );
    el.removeEventListener( 'contextmenu', this._menu );
    el.style.touchAction = '';
    this._punteros.clear();
  }

}
