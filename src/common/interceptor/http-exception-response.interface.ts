interface error {
  message: string;
  /** A machine-readable reason, such as SUBSCRIPTION_READ_ONLY. */
  code?: string;
}

export interface HttpExceptionResponse {
  error: error;
}

export interface CustomHttpExceptionResponse extends HttpExceptionResponse {
  status: string;
}
