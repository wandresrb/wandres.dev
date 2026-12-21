export const definicion = {
  StartAt: 'Cobrar',
  States: {
    Cobrar: {
      Type: 'Task',
      Resource: 'arn:aws:lambda:eu-west-1:000:function:cobrar',
      Retry: [{ ErrorEquals: ['Transitorio'], IntervalSeconds: 2, BackoffRate: 2, MaxAttempts: 4 }],
      Catch: [{ ErrorEquals: ['States.ALL'], Next: 'Compensar' }],
      Next: 'EsperaDesistimiento',
    },
    EsperaDesistimiento: { Type: 'Wait', Seconds: 1209600, Next: 'PrepararEnvio' },
    PrepararEnvio: { Type: 'Task', Resource: 'arn:aws:states:::lambda:invoke', End: true },
    Compensar: { Type: 'Task', Resource: 'arn:aws:lambda:eu-west-1:000:function:abonar', End: true },
  },
} as const

