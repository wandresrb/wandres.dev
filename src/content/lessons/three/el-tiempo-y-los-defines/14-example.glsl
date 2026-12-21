#pragma unroll_loop_start
for ( int i = 0; i < 4; i ++ ) {
  color += texture2D( uMapas[ i ], vUv ).rgb * uPesos[ i ];
}
#pragma unroll_loop_end
