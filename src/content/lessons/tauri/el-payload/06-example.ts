type ErrorPayload = {
  code: string;
  message: string;
  retryable?: boolean;
  details?: unknown;
  traceId?: string;
};
