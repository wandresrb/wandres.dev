this._initPromise = new Promise( async ( resolve, reject ) => {

  let backend = this.backend;

  try {

    await backend.init( this );

  } catch ( error ) {

    if ( this._getFallback !== null ) {

      // try the fallback

      try {

        this.backend = backend = this._getFallback( error );
        await backend.init( this );

      } catch ( error ) {

        reject( error );
        return;

      }

    } else {

      reject( error );
      return;

    }

  }
  // ...
