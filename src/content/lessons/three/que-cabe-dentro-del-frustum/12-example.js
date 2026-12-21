const AYUDAS = 1;   // canal 1: gizmos, helpers, cajas de depuración

helper.layers.set( AYUDAS );          // solo en el canal 1
camaraDepuracion.layers.enable( AYUDAS );   // esta cámara los ve, la principal no
