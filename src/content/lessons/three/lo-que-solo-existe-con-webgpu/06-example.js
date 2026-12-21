const renderer = new WebGPURenderer( { trackTimestamp: true } );
await renderer.init();

// ... tras renderizar
const ms = await renderer.resolveTimestampsAsync( 'render' );
