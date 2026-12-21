// condicion() ? <A/> : <B/>
const _c$ = _$memo(() => !!condicion());
_$insert(_el$, () => _c$() ? _$createComponent(A, {}) : _$createComponent(B, {}));
